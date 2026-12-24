<!-- 원문: https://docs.github.com/en/actions/how-tos/deploy/deploy-to-third-party-platforms/amazon-elastic-container-service | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Amazon Elastic Container Service에 배포하기

지속적 배포(CD) 워크플로의 일부로 프로젝트를 Amazon Elastic Container Service(ECS)에 배포하는 방법을 알아보세요.

## 사전 요구 사항

GitHub Actions 워크플로를 만들기 전에 먼저 Amazon ECR과 ECS에 대한 다음 설정 단계를 완료해야 합니다.

1. 이미지를 저장할 Amazon ECR 리포지토리를 만듭니다.

    예를 들어 [AWS CLI](https://aws.amazon.com/cli/)를 사용하면 다음과 같습니다.

    ```bash
    aws ecr create-repository \
        --repository-name MY_ECR_REPOSITORY \
        --region MY_AWS_REGION

    ```

    아래 워크플로의 `ECR_REPOSITORY` 변수에 같은 Amazon ECR 리포지토리 이름(여기서는 `MY_ECR_REPOSITORY`로 표시)을 사용해야 합니다.

    아래 워크플로의 `AWS_REGION` 변수에 같은 AWS 리전 값(여기서는 `MY_AWS_REGION`으로 표시)을 사용해야 합니다.

1. Amazon ECS 태스크 정의, 클러스터, 서비스를 만듭니다.

    자세한 내용은 [Amazon ECS 콘솔의 시작하기 마법사](https://us-east-2.console.aws.amazon.com/ecs/home?region=us-east-2#/firstRun)를 따르거나 Amazon ECS 문서의 [시작하기 가이드](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/getting-started-fargate.html)를 참고하세요.

    Amazon ECS 서비스와 클러스터에 설정한 이름을 기록해 두고, 아래 워크플로의 `ECS_SERVICE`와 `ECS_CLUSTER` 변수에 사용해야 합니다.

1. Amazon ECS 태스크 정의를 GitHub 리포지토리에 JSON 파일로 저장합니다.

    파일의 형식은 다음 명령으로 생성한 출력과 같아야 합니다.

    ```bash

    aws ecs register-task-definition --generate-cli-skeleton

    ```

    아래 워크플로의 `ECS_TASK_DEFINITION` 변수를 JSON 파일의 경로로 설정해야 합니다.

    아래 워크플로의 `CONTAINER_NAME` 변수를 태스크 정의의 `containerDefinitions` 섹션에 있는 컨테이너 이름으로 설정해야 합니다.

1. Amazon IAM 액세스 키의 값을 저장하는 `AWS_ACCESS_KEY_ID`와 `AWS_SECRET_ACCESS_KEY`라는 GitHub Actions 시크릿을 만듭니다.

    GitHub Actions용 시크릿을 만드는 방법에 대한 자세한 내용은 [GitHub Actions에서 시크릿 사용하기](../../write-workflows/choose-what-workflows-do/use-secrets.md#creating-secrets-for-a-repository)를 참고하세요.

    IAM 사용자에 권장되는 IAM 정책과 액세스 키 자격 증명을 처리하는 방법은 아래에서 사용하는 각 액션의 문서를 참고하세요.

1. 선택적으로 배포 환경을 구성합니다. 환경은 `production`, `staging`, `development` 같은 일반적인 배포 대상을 설명하는 데 사용됩니다. GitHub Actions 워크플로가 환경에 배포하면 환경이 리포지토리의 기본 페이지에 표시됩니다. 환경을 사용해 작업이 진행되려면 승인을 받도록 요구하거나, 워크플로를 트리거할 수 있는 브랜치를 제한하거나, 사용자 지정 배포 보호 규칙으로 배포를 제어하거나, 시크릿에 대한 액세스를 제한할 수 있습니다. 환경을 만드는 방법에 대한 자세한 내용은 [배포용 환경 관리하기](../configure-and-manage-deployments/manage-environments.md)를 참고하세요.

## 워크플로 만들기

사전 요구 사항을 완료하면 워크플로를 만들 수 있습니다.

다음 예제 워크플로는 컨테이너 이미지를 빌드하고 Amazon ECR에 푸시하는 방법을 보여 줍니다. 그런 다음 새 이미지 ID로 태스크 정의를 업데이트하고 태스크 정의를 Amazon ECS에 배포합니다.

워크플로 `env` 키의 모든 변수에 자신의 값을 제공해야 합니다.

배포 환경을 구성한 경우 `environment`의 값을 환경의 이름으로 변경하세요. 환경을 구성하지 않았거나, 워크플로가 비공개 리포지토리에 있고 GitHub Enterprise Cloud를 사용하지 않는 경우 `environment` 키를 삭제하세요.

```yaml
# This workflow uses actions that are not certified by GitHub.
# They are provided by a third-party and are governed by
# separate terms of service, privacy policy, and support
# documentation.

# GitHub recommends pinning actions to a commit SHA.
# To get a newer version, you will need to update the SHA.
# You can also reference a tag or branch, but the action may change without warning.

name: Deploy to Amazon ECS

on:
  push:
    branches:
      - main

env:
  AWS_REGION: MY_AWS_REGION                   # set this to your preferred AWS region, e.g. us-west-1
  ECR_REPOSITORY: MY_ECR_REPOSITORY           # set this to your Amazon ECR repository name
  ECS_SERVICE: MY_ECS_SERVICE                 # set this to your Amazon ECS service name
  ECS_CLUSTER: MY_ECS_CLUSTER                 # set this to your Amazon ECS cluster name
  ECS_TASK_DEFINITION: MY_ECS_TASK_DEFINITION # set this to the path to your Amazon ECS task definition
                                               # file, e.g. .aws/task-definition.json
  CONTAINER_NAME: MY_CONTAINER_NAME           # set this to the name of the container in the
                                               # containerDefinitions section of your task definition

jobs:
  deploy:
    name: Deploy
    runs-on: ubuntu-latest
    environment: production

    steps:
      - name: Checkout
        uses: actions/checkout@v6

      - name: Configure AWS credentials
        uses: aws-actions/configure-aws-credentials@0e613a0980cbf65ed5b322eb7a1e075d28913a83
        with:
          aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
          aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
          aws-region: ${{ env.AWS_REGION }}

      - name: Login to Amazon ECR
        id: login-ecr
        uses: aws-actions/amazon-ecr-login@62f4f872db3836360b72999f4b87f1ff13310f3a

      - name: Build, tag, and push image to Amazon ECR
        id: build-image
        env:
          ECR_REGISTRY: ${{ steps.login-ecr.outputs.registry }}
          IMAGE_TAG: ${{ github.sha }}
        run: |
          # Build a docker container and
          # push it to ECR so that it can
          # be deployed to ECS.
          docker build -t $ECR_REGISTRY/$ECR_REPOSITORY:$IMAGE_TAG .
          docker push $ECR_REGISTRY/$ECR_REPOSITORY:$IMAGE_TAG
          echo "image=$ECR_REGISTRY/$ECR_REPOSITORY:$IMAGE_TAG" >> $GITHUB_OUTPUT

      - name: Fill in the new image ID in the Amazon ECS task definition
        id: task-def
        uses: aws-actions/amazon-ecs-render-task-definition@c804dfbdd57f713b6c079302a4c01db7017a36fc
        with:
          task-definition: ${{ env.ECS_TASK_DEFINITION }}
          container-name: ${{ env.CONTAINER_NAME }}
          image: ${{ steps.build-image.outputs.image }}

      - name: Deploy Amazon ECS task definition
        uses: aws-actions/amazon-ecs-deploy-task-definition@df9643053eda01f169e64a0e60233aacca83799a
        with:
          task-definition: ${{ steps.task-def.outputs.task-definition }}
          service: ${{ env.ECS_SERVICE }}
          cluster: ${{ env.ECS_CLUSTER }}
          wait-for-service-stability: true
```

## 더 읽을거리

원본 워크플로 템플릿은 GitHub Actions `starter-workflows` 리포지토리의 [`aws.yml`](https://github.com/actions/starter-workflows/blob/main/deployments/aws.yml)을 참고하세요.

이 예제에서 사용한 서비스에 대한 자세한 내용은 다음 문서를 참고하세요.

- Amazon AWS 문서의 [Security best practices in IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html)
- 공식 AWS [Configure AWS Credentials](https://github.com/aws-actions/configure-aws-credentials) 액션
- 공식 AWS [Amazon ECR "Login"](https://github.com/aws-actions/amazon-ecr-login) 액션
- 공식 AWS [Amazon ECS "Render Task Definition"](https://github.com/aws-actions/amazon-ecs-render-task-definition) 액션
- 공식 AWS [Amazon ECS "Deploy Task Definition"](https://github.com/aws-actions/amazon-ecs-deploy-task-definition) 액션
