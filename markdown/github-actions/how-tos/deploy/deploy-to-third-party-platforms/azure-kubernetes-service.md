<!-- 원문: https://docs.github.com/en/actions/how-tos/deploy/deploy-to-third-party-platforms/azure-kubernetes-service | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Azure Kubernetes Service에 배포하기

지속적 배포(CD) 워크플로의 일부로 프로젝트를 Azure Kubernetes Service(AKS)에 배포하는 방법을 알아보세요.

## 사전 요구 사항

GitHub Actions 워크플로를 만들기 전에 먼저 다음 설정 단계를 완료해야 합니다.

1. 대상 AKS 클러스터와 Azure Container Registry(ACR)를 만듭니다. 자세한 내용은 Azure 문서의 [Quickstart: Deploy an AKS cluster by using the Azure portal - Azure Kubernetes Service](https://docs.microsoft.com/azure/aks/kubernetes-walkthrough-portal)와 [Quickstart - Create registry in portal - Azure Container Registry](https://docs.microsoft.com/azure/container-registry/container-registry-get-started-portal)를 참고하세요.

1. Azure 자격 증명을 저장하는 `AZURE_CREDENTIALS`라는 시크릿을 만듭니다. 이 정보를 찾고 시크릿을 구성하는 방법에 대한 자세한 내용은 [`Azure/login` 액션 문서](https://github.com/Azure/login#configure-a-service-principal-with-a-secret)를 참고하세요.

## 워크플로 만들기

사전 요구 사항을 완료하면 워크플로를 만들 수 있습니다.

다음 예제 워크플로는 코드가 리포지토리에 푸시될 때 프로젝트를 빌드하고 Azure Kubernetes Service에 배포하는 방법을 보여 줍니다.

워크플로 `env` 키에서 다음 값을 변경하세요.

- `AZURE_CONTAINER_REGISTRY`를 컨테이너 레지스트리의 이름으로 변경
- `PROJECT_NAME`을 프로젝트의 이름으로 변경
- `RESOURCE_GROUP`을 AKS 클러스터가 들어 있는 리소스 그룹으로 변경
- `CLUSTER_NAME`을 AKS 클러스터의 이름으로 변경

이 워크플로는 [`azure/k8s-bake` 액션](https://github.com/Azure/k8s-bake)에 `helm` 렌더 엔진을 사용합니다. `helm` 렌더 엔진을 사용하려면 `CHART_PATH`의 값을 helm 파일의 경로로 변경하세요. `CHART_OVERRIDE_PATH`는 재정의 파일 경로의 배열로 변경하세요. 다른 렌더 엔진을 사용하면 `azure/k8s-bake` 액션에 보내는 입력 매개변수를 업데이트하세요.

```yaml
# This workflow uses actions that are not certified by GitHub.
# They are provided by a third-party and are governed by
# separate terms of service, privacy policy, and support
# documentation.

# GitHub recommends pinning actions to a commit SHA.
# To get a newer version, you will need to update the SHA.
# You can also reference a tag or branch, but the action may change without warning.

name: Build and deploy to Azure Kubernetes Service

env:
  AZURE_CONTAINER_REGISTRY: MY_REGISTRY_NAME # set this to the name of your container registry
  PROJECT_NAME: MY_PROJECT_NAME              # set this to your project's name
  RESOURCE_GROUP: MY_RESOURCE_GROUP          # set this to the resource group containing your AKS cluster
  CLUSTER_NAME: MY_CLUSTER_NAME              # set this to the name of your AKS cluster
  REGISTRY_URL: MY_REGISTRY_URL              # set this to the URL of your registry
  # If you bake using helm:
  CHART_PATH: MY_HELM_FILE                   # set this to the path to your helm file
  CHART_OVERRIDE_PATH: MY_OVERRIDE_FILES     # set this to an array of override file paths

on: [push]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v6

    - name: Azure Login
      uses: azure/login@14a755a4e2fd6dff25794233def4f2cf3f866955
      with:
        creds: ${{ secrets.AZURE_CREDENTIALS }}

    - name: Build image on ACR
      uses: azure/CLI@61bb69d64d613b52663984bf12d6bac8fd7b3cc8
      with:
        azcliversion: 2.29.1
        inlineScript: |
          az configure --defaults acr=${{ env.AZURE_CONTAINER_REGISTRY }}
          az acr build -t -t ${{ env.REGISTRY_URL }}/${{ env.PROJECT_NAME }}:${{ github.sha }}

    - name: Gets K8s context
      uses: azure/aks-set-context@94ccc775c1997a3fcfbfbce3c459fec87e0ab188
      with:
          creds: ${{ secrets.AZURE_CREDENTIALS }}
          resource-group: ${{ env.RESOURCE_GROUP }}
          cluster-name: ${{ env.CLUSTER_NAME }}
      id: login

    - name: Configure deployment
      uses: azure/k8s-bake@61041e8c2f75c1f01186c8f05fb8b24e1fc507d8
      with:
        renderEngine: 'helm'
        helmChart: ${{ env.CHART_PATH }}
        overrideFiles: ${{ env.CHART_OVERRIDE_PATH }}
        overrides: |
          replicas:2
        helm-version: 'latest'
      id: bake

    - name: Deploys application
      uses: Azure/k8s-deploy@dd4bbd13a5abd2fc9ca8bdcb8aee152bb718fa78
      with:
        manifests: ${{ steps.bake.outputs.manifestsBundle }}
        images: |
          ${{ env.AZURE_CONTAINER_REGISTRY }}.azurecr.io/${{ env.PROJECT_NAME }}:${{ github.sha }}
        imagepullsecrets: |
          ${{ env.PROJECT_NAME }}
```

## 더 읽을거리

- 원본 워크플로 템플릿은 GitHub Actions `starter-workflows` 리포지토리의 [`azure-kubernetes-service.yml`](https://github.com/actions/starter-workflows/blob/main/deployments/azure-kubernetes-service.yml)을 참고하세요.
- 이 워크플로에 사용한 액션은 공식 Azure [`Azure/login`](https://github.com/Azure/login), [`Azure/aks-set-context`](https://github.com/Azure/aks-set-context), [`Azure/CLI`](https://github.com/Azure/CLI), [`Azure/k8s-bake`](https://github.com/Azure/k8s-bake), [`Azure/k8s-deploy`](https://github.com/Azure/k8s-deploy) 액션입니다.
- Azure에 배포하는 GitHub Action 워크플로의 더 많은 예는 [actions-workflow-samples](https://github.com/Azure/actions-workflow-samples) 리포지토리를 참고하세요.
