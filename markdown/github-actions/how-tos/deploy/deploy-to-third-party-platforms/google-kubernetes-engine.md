<!-- 원문: https://docs.github.com/en/actions/how-tos/deploy/deploy-to-third-party-platforms/google-kubernetes-engine | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Google Kubernetes Engine에 배포하기

지속적 배포(CD) 워크플로의 일부로 프로젝트를 Google Kubernetes Engine(GKE)에 배포하는 방법을 알아보세요.

## 사전 요구 사항

워크플로를 만들기 전에 Kubernetes 프로젝트에 대해 다음 단계를 완료해야 합니다. 이 가이드에서는 프로젝트의 루트에 `Dockerfile`과 Kubernetes Deployment 구성 파일이 이미 있다고 가정합니다.

### GKE 클러스터 만들기

GKE 클러스터를 만들려면 먼저 `gcloud` CLI를 사용해 인증해야 합니다. 이 단계에 대한 자세한 내용은 다음 문서를 참고하세요.

- [`gcloud auth login`](https://cloud.google.com/sdk/gcloud/reference/auth/login)
- [`gcloud` CLI](https://cloud.google.com/sdk/gcloud/reference)
- [`gcloud` CLI and Cloud SDK](https://cloud.google.com/sdk/gcloud#the_gcloud_cli_and_cloud_sdk)

예를 들면 다음과 같습니다.

```shell
$ gcloud container clusters create $GKE_CLUSTER \
	--project=$GKE_PROJECT \
	--zone=$GKE_ZONE
```

### API 활성화하기

Kubernetes Engine과 Container Registry API를 활성화합니다. 예를 들면 다음과 같습니다.

```shell
$ gcloud services enable \
	containerregistry.googleapis.com \
	container.googleapis.com
```

### 서비스 계정 구성 및 자격 증명 저장하기

이 절차에서는 GKE 통합을 위한 서비스 계정을 만드는 방법을 보여 줍니다. 계정을 만들고, 역할을 추가하고, 키를 가져와 `GKE_SA_KEY`라는 base64로 인코딩된 암호화된 리포지토리 시크릿으로 저장하는 방법을 설명합니다.

1. 새 서비스 계정을 만듭니다.

    ```shell
    gcloud iam service-accounts create $SA_NAME
    ```

1. 방금 만든 서비스 계정의 이메일 주소를 가져옵니다.

    ```shell
    gcloud iam service-accounts list
    ```

1. 서비스 계정에 역할을 추가합니다.

    !!! note "Note"

        요구 사항에 맞게 더 제한적인 역할을 적용하세요.

    ```shell
    gcloud projects add-iam-policy-binding $GKE_PROJECT \
     --member=serviceAccount:$SA_EMAIL \
     --role=roles/container.admin
    gcloud projects add-iam-policy-binding $GKE_PROJECT \
     --member=serviceAccount:$SA_EMAIL \
     --role=roles/storage.admin
    gcloud projects add-iam-policy-binding $GKE_PROJECT \
     --member=serviceAccount:$SA_EMAIL \
     --role=roles/container.clusterViewer
    ```

1. 서비스 계정의 JSON 키 파일을 다운로드합니다.

    ```shell
    gcloud iam service-accounts keys create key.json --iam-account=$SA_EMAIL
    ```

1. 서비스 계정 키를 `GKE_SA_KEY`라는 시크릿으로 저장합니다.

    ```shell
    export GKE_SA_KEY=$(cat key.json | base64)
    ```

    시크릿을 저장하는 방법에 대한 자세한 내용은 [GitHub Actions에서 시크릿 사용하기](../../write-workflows/choose-what-workflows-do/use-secrets.md)를 참고하세요.

### 프로젝트 이름 저장하기

프로젝트의 이름을 `GKE_PROJECT`라는 시크릿으로 저장합니다. 시크릿을 저장하는 방법에 대한 자세한 내용은 [GitHub Actions에서 시크릿 사용하기](../../write-workflows/choose-what-workflows-do/use-secrets.md)를 참고하세요.

### (선택 사항) kustomize 구성하기

Kustomize는 YAML 사양을 관리하는 데 사용하는 선택적 도구입니다. `kustomization` 파일을 만든 후 아래 워크플로를 사용해 이미지의 필드를 동적으로 설정하고 그 결과를 `kubectl`로 파이프할 수 있습니다. 자세한 내용은 [kustomize 사용법](https://github.com/kubernetes-sigs/kustomize#usage)을 참고하세요.

### (선택 사항) 배포 환경 구성하기

환경은 `production`, `staging`, `development`와 같은 일반적인 배포 대상을 설명하는 데 사용합니다. GitHub Actions 워크플로가 환경에 배포하면 그 환경이 리포지토리의 기본 페이지에 표시됩니다. 환경을 사용해 작업을 진행하기 전에 승인을 요구하거나, 워크플로를 트리거할 수 있는 브랜치를 제한하거나, 사용자 지정 배포 보호 규칙으로 배포를 통제하거나, 시크릿 접근을 제한할 수 있습니다. 환경을 만드는 방법에 대한 자세한 내용은 [배포용 환경 관리하기](../configure-and-manage-deployments/manage-environments.md)를 참고하세요.

## 워크플로 만들기

사전 요구 사항을 완료하면 워크플로를 만들 수 있습니다.

다음 예제 워크플로는 컨테이너 이미지를 빌드하고 GCR에 푸시하는 방법을 보여 줍니다. 그런 다음 Kubernetes 도구(예: `kubectl`과 `kustomize`)를 사용해 이미지를 클러스터 배포로 가져옵니다.

`env` 키에서 `GKE_CLUSTER`의 값을 클러스터의 이름으로, `GKE_ZONE`을 클러스터 영역으로, `DEPLOYMENT_NAME`을 배포의 이름으로, `IMAGE`를 이미지의 이름으로 변경하세요.

배포 환경을 구성한 경우 `environment`의 값을 환경의 이름으로 변경하세요. 환경을 구성하지 않았거나, 워크플로가 비공개 리포지토리에 있고 GitHub Enterprise Cloud를 사용하지 않는 경우 `environment` 키를 삭제하세요.

```yaml
# This workflow uses actions that are not certified by GitHub.
# They are provided by a third-party and are governed by
# separate terms of service, privacy policy, and support
# documentation.

# GitHub recommends pinning actions to a commit SHA.
# To get a newer version, you will need to update the SHA.
# You can also reference a tag or branch, but the action may change without warning.

name: Build and Deploy to GKE

on:
  push:
    branches:
      - main

env:
  PROJECT_ID: ${{ secrets.GKE_PROJECT }}
  GKE_CLUSTER: cluster-1    # Add your cluster name here.
  GKE_ZONE: us-central1-c   # Add your cluster zone here.
  DEPLOYMENT_NAME: gke-test # Add your deployment name here.
  IMAGE: static-site

jobs:
  setup-build-publish-deploy:
    name: Setup, Build, Publish, and Deploy
    runs-on: ubuntu-latest
    environment: production

    steps:
    - name: Checkout
      uses: actions/checkout@v6

    # Setup gcloud CLI
    - uses: google-github-actions/setup-gcloud@1bee7de035d65ec5da40a31f8589e240eba8fde5
      with:
        service_account_key: ${{ secrets.GKE_SA_KEY }}
        project_id: ${{ secrets.GKE_PROJECT }}

    # Configure Docker to use the gcloud command-line tool as a credential
    # helper for authentication
    - run: |-
        gcloud --quiet auth configure-docker

    # Get the GKE credentials so we can deploy to the cluster
    - uses: google-github-actions/get-gke-credentials@db150f2cc60d1716e61922b832eae71d2a45938f
      with:
        cluster_name: ${{ env.GKE_CLUSTER }}
        location: ${{ env.GKE_ZONE }}
        credentials: ${{ secrets.GKE_SA_KEY }}

    # Build the Docker image
    - name: Build
      run: |-
        docker build \
          --tag "gcr.io/$PROJECT_ID/$IMAGE:$GITHUB_SHA" \
          --build-arg GITHUB_SHA="$GITHUB_SHA" \
          --build-arg GITHUB_REF="$GITHUB_REF" \
          .

    # Push the Docker image to Google Container Registry
    - name: Publish
      run: |-
        docker push "gcr.io/$PROJECT_ID/$IMAGE:$GITHUB_SHA"

    # Set up kustomize
    - name: Set up Kustomize
      run: |-
        curl -sfLo kustomize https://github.com/kubernetes-sigs/kustomize/releases/download/v3.1.0/kustomize_3.1.0_linux_amd64
        chmod u+x ./kustomize

    # Deploy the Docker image to the GKE cluster
    - name: Deploy
      run: |-
        ./kustomize edit set image gcr.io/PROJECT_ID/IMAGE:TAG=gcr.io/$PROJECT_ID/$IMAGE:$GITHUB_SHA
        ./kustomize build . | kubectl apply -f -
        kubectl rollout status deployment/$DEPLOYMENT_NAME
        kubectl get services -o wide
```

## 더 읽을거리

이 예제에서 사용한 도구에 대한 자세한 내용은 다음 문서를 참고하세요.

- 전체 워크플로 템플릿은 ["Build and Deploy to GKE" 워크플로](https://github.com/actions/starter-workflows/blob/main/deployments/google.yml)를 참고하세요.
- Kubernetes YAML 사용자 지정 엔진: [Kustomize](https://kustomize.io/)
- Google Kubernetes Engine 문서의 [Deploying a containerized web application](https://cloud.google.com/kubernetes-engine/docs/tutorials/hello-app)
