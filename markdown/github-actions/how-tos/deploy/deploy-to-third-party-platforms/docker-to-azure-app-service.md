<!-- 원문: https://docs.github.com/en/actions/how-tos/deploy/deploy-to-third-party-platforms/docker-to-azure-app-service | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Azure App Service에 Docker 배포하기

지속적 배포(CD) 워크플로의 일부로 Docker 컨테이너를 Azure App Service에 배포하는 방법을 알아보세요.

## 사전 요구 사항

GitHub Actions 워크플로를 만들기 전에 먼저 다음 설정 단계를 완료해야 합니다.

1. Azure App Service 플랜을 만듭니다.

    예를 들어 Azure CLI를 사용해 새 App Service 플랜을 만들 수 있습니다.

    ```bash
    az appservice plan create \
       --resource-group MY_RESOURCE_GROUP \
       --name MY_APP_SERVICE_PLAN \
       --is-linux
    ```

    위 명령에서 `MY_RESOURCE_GROUP`을 기존 Azure 리소스 그룹으로, `MY_APP_SERVICE_PLAN`을 App Service 플랜의 새 이름으로 바꾸세요.

    [Azure CLI](https://docs.microsoft.com/cli/azure/) 사용에 대한 자세한 내용은 다음 Azure 문서를 참고하세요.

    - 인증에 대해서는 [Sign in with Azure CLI](https://docs.microsoft.com/cli/azure/authenticate-azure-cli)를 참고하세요.
    - 새 리소스 그룹을 만들어야 하는 경우 [az group](https://docs.microsoft.com/cli/azure/group?view=azure-cli-latest#az_group_create)을 참고하세요.

1. 웹앱을 만듭니다.

    예를 들어 Azure CLI를 사용해 Azure App Service 웹앱을 만들 수 있습니다.

    ```shell
    az webapp create \
        --name MY_WEBAPP_NAME \
        --plan MY_APP_SERVICE_PLAN \
        --resource-group MY_RESOURCE_GROUP \
        --deployment-container-image-name nginx:latest
    ```

    위 명령에서 매개변수를 자신의 값으로 바꾸세요. 여기서 `MY_WEBAPP_NAME`은 웹앱의 새 이름입니다.

1. Azure 게시 프로필을 구성하고 `AZURE_WEBAPP_PUBLISH_PROFILE` 시크릿을 만듭니다.

    게시 프로필을 사용해 Azure 배포 자격 증명을 생성합니다. 자세한 내용은 Azure 문서의 [Generate deployment credentials](https://docs.microsoft.com/azure/app-service/deploy-github-actions?tabs=applevel#generate-deployment-credentials)를 참고하세요.

    GitHub 리포지토리에서 게시 프로필의 내용이 들어 있는 `AZURE_WEBAPP_PUBLISH_PROFILE`이라는 시크릿을 만듭니다. 시크릿을 만드는 방법에 대한 자세한 내용은 [GitHub Actions에서 시크릿 사용하기](../../write-workflows/choose-what-workflows-do/use-secrets.md#creating-secrets-for-a-repository)를 참고하세요.

1. 웹앱의 레지스트리 자격 증명을 설정합니다.

    `repo`와 `read:packages` 범위가 있는 개인용 액세스 토큰(클래식)을 만듭니다. 자세한 내용은 [개인용 액세스 토큰 관리하기](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens)를 참고하세요.

    `DOCKER_REGISTRY_SERVER_URL`을 `https://ghcr.io`로, `DOCKER_REGISTRY_SERVER_USERNAME`을 리포지토리를 소유한 GitHub 사용자 이름이나 조직으로, `DOCKER_REGISTRY_SERVER_PASSWORD`를 위에서 만든 개인용 액세스 토큰으로 설정합니다. 이렇게 하면 웹앱에 자격 증명이 제공되므로, 워크플로가 새로 빌드한 이미지를 레지스트리에 푸시한 후 웹앱이 컨테이너 이미지를 가져올 수 있습니다. 다음 Azure CLI 명령으로 이 작업을 수행할 수 있습니다.

    ```shell
     az webapp config appsettings set \
         --name MY_WEBAPP_NAME \
         --resource-group MY_RESOURCE_GROUP \
         --settings DOCKER_REGISTRY_SERVER_URL=https://ghcr.io DOCKER_REGISTRY_SERVER_USERNAME=MY_REPOSITORY_OWNER DOCKER_REGISTRY_SERVER_PASSWORD=MY_PERSONAL_ACCESS_TOKEN
    ```

1. 선택적으로 배포 환경을 구성합니다. 환경은 `production`, `staging`, `development` 같은 일반적인 배포 대상을 설명하는 데 사용됩니다. GitHub Actions 워크플로가 환경에 배포하면 환경이 리포지토리의 기본 페이지에 표시됩니다. 환경을 사용해 작업이 진행되려면 승인을 받도록 요구하거나, 워크플로를 트리거할 수 있는 브랜치를 제한하거나, 사용자 지정 배포 보호 규칙으로 배포를 제어하거나, 시크릿에 대한 액세스를 제한할 수 있습니다. 환경을 만드는 방법에 대한 자세한 내용은 [배포용 환경 관리하기](../configure-and-manage-deployments/manage-environments.md)를 참고하세요.

## 워크플로 만들기

사전 요구 사항을 완료하면 워크플로를 만들 수 있습니다.

다음 예제 워크플로는 `main` 브랜치에 푸시가 있을 때 Docker 컨테이너를 빌드하고 Azure App Service에 배포하는 방법을 보여 줍니다.

워크플로 `env` 키의 `AZURE_WEBAPP_NAME`을 만든 웹앱의 이름으로 설정해야 합니다.

배포 환경을 구성한 경우 `environment`의 값을 환경의 이름으로 변경하세요. 환경을 구성하지 않았거나, 워크플로가 비공개 리포지토리에 있고 GitHub Enterprise Cloud를 사용하지 않는 경우 `environment` 키를 삭제하세요.

```yaml
# This workflow uses actions that are not certified by GitHub.
# They are provided by a third-party and are governed by
# separate terms of service, privacy policy, and support
# documentation.

# GitHub recommends pinning actions to a commit SHA.
# To get a newer version, you will need to update the SHA.
# You can also reference a tag or branch, but the action may change without warning.

name: Build and deploy a container to an Azure Web App

env:
  AZURE_WEBAPP_NAME: MY_WEBAPP_NAME   # set this to your application's name

on:
  push:
    branches:
      - main

permissions:
  contents: 'read'
  packages: 'write'

jobs:
  build:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v6

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b

      - name: Log in to GitHub container registry
        uses: docker/login-action@8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d
        with:
          registry: ghcr.io
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}

      - name: Lowercase the repo name
        run: echo "REPO=${GITHUB_REPOSITORY,,}" >>${GITHUB_ENV}

      - name: Build and push container image to registry
        uses: docker/build-push-action@9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f
        with:
          push: true
          tags: ghcr.io/${{ env.REPO }}:${{ github.sha }}
          file: ./Dockerfile

  deploy:
    runs-on: ubuntu-latest

    needs: build

    environment:
      name: 'production'
      url: ${{ steps.deploy-to-webapp.outputs.webapp-url }}

    steps:
      - name: Lowercase the repo name
        run: echo "REPO=${GITHUB_REPOSITORY,,}" >>${GITHUB_ENV}

      - name: Deploy to Azure Web App
        id: deploy-to-webapp
        uses: azure/webapps-deploy@85270a1854658d167ab239bce43949edb336fa7c
        with:
          app-name: ${{ env.AZURE_WEBAPP_NAME }}
          publish-profile: ${{ secrets.AZURE_WEBAPP_PUBLISH_PROFILE }}
          images: 'ghcr.io/${{ env.REPO }}:${{ github.sha }}'
```

## 더 읽을거리

- 원본 워크플로 템플릿은 GitHub Actions `starter-workflows` 리포지토리의 [`azure-container-webapp.yml`](https://github.com/actions/starter-workflows/blob/main/deployments/azure-container-webapp.yml)을 참고하세요.
- 웹앱을 배포하는 데 사용한 액션은 공식 Azure [`Azure/webapps-deploy`](https://github.com/Azure/webapps-deploy) 액션입니다.
- Azure에 배포하는 GitHub Action 워크플로의 더 많은 예는 [actions-workflow-samples](https://github.com/Azure/actions-workflow-samples) 리포지토리를 참고하세요.
