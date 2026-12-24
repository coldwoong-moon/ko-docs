<!-- 원문: https://docs.github.com/en/actions/how-tos/deploy/deploy-to-third-party-platforms/azure-static-web-app | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Azure Static Web App에 배포하기

지속적 배포(CD) 워크플로의 일부로 웹앱을 Azure Static Web App에 배포하는 방법을 알아보세요.

## 사전 요구 사항

GitHub Actions 워크플로를 만들기 전에 먼저 다음 설정 단계를 완료해야 합니다.

1. 배포 소스에 'Other' 옵션을 사용해 Azure Static Web App을 만듭니다. 자세한 내용은 Azure 문서의 [Quickstart: Building your first static site in the Azure portal](https://docs.microsoft.com/azure/static-web-apps/get-started-portal)을 참고하세요.

1. 정적 웹앱 배포 토큰을 값으로 하는 `AZURE_STATIC_WEB_APPS_API_TOKEN`이라는 시크릿을 만듭니다. 배포 토큰을 찾는 방법에 대한 자세한 내용은 Azure 문서의 [Reset deployment tokens in Azure Static Web Apps](https://docs.microsoft.com/azure/static-web-apps/deployment-token-management)를 참고하세요.

## 워크플로 만들기

사전 요구 사항을 완료하면 워크플로를 만들 수 있습니다.

다음 예제 워크플로는 `main` 브랜치에 푸시가 있거나 `main`을 대상으로 하는 풀 리퀘스트가 열리거나, 동기화되거나, 다시 열릴 때 Azure 정적 웹앱을 빌드하고 배포하는 방법을 보여 줍니다. 이 워크플로는 `main`을 대상으로 하는 풀 리퀘스트가 닫히면 해당 사전 프로덕션 배포도 제거합니다.

워크플로 `env` 키에서 다음 값을 변경하세요.

- `APP_LOCATION`을 클라이언트 코드의 위치로 변경
- `API_LOCATION`을 API 소스 코드의 위치로 변경. `API_LOCATION`이 관련 없는 경우 이 변수와 변수가 사용된 줄을 삭제해도 됩니다.
- `OUTPUT_LOCATION`을 클라이언트 코드 빌드 출력의 위치로 변경

이 값에 대한 자세한 내용은 Azure 문서의 [Build configuration for Azure Static Web Apps](https://docs.microsoft.com/azure/static-web-apps/build-configuration?tabs=github-actions)를 참고하세요.

```yaml
# This workflow uses actions that are not certified by GitHub.
# They are provided by a third-party and are governed by
# separate terms of service, privacy policy, and support
# documentation.

# GitHub recommends pinning actions to a commit SHA.
# To get a newer version, you will need to update the SHA.
# You can also reference a tag or branch, but the action may change without warning.

name: Deploy web app to Azure Static Web Apps

env:
  APP_LOCATION: "/" # location of your client code
  API_LOCATION: "api" # location of your api source code - optional
  OUTPUT_LOCATION: "build" # location of client code build output

on:
  push:
    branches:
      - main
  pull_request:
    types: [opened, synchronize, reopened, closed]
    branches:
      - main

permissions:
  issues: write
  contents: read
  pull-requests: write

jobs:
  build_and_deploy:
    if: github.event_name == 'push' || (github.event_name == 'pull_request' && github.event.action != 'closed')
    runs-on: ubuntu-latest
    name: Build and Deploy
    steps:
      - uses: actions/checkout@v6
        with:
          submodules: true
      - name: Build And Deploy
        uses: Azure/static-web-apps-deploy@1a947af9992250f3bc2e68ad0754c0b0c11566c9
        with:
          azure_static_web_apps_api_token: ${{ secrets.AZURE_STATIC_WEB_APPS_API_TOKEN }}
          repo_token: ${{ secrets.GITHUB_TOKEN }}
          action: "upload"
          app_location: ${{ env.APP_LOCATION }}
          api_location: ${{ env.API_LOCATION }}
          output_location: ${{ env.OUTPUT_LOCATION }}

  close_pull_request:
    if: github.event_name == 'pull_request' && github.event.action == 'closed'
    runs-on: ubuntu-latest
    name: Close Pull Request
    steps:
      - name: Close Pull Request
        uses: Azure/static-web-apps-deploy@1a947af9992250f3bc2e68ad0754c0b0c11566c9
        with:
          azure_static_web_apps_api_token: ${{ secrets.AZURE_STATIC_WEB_APPS_API_TOKEN }}
          action: "close"
```

## 더 읽을거리

- 원본 워크플로 템플릿은 GitHub Actions `starter-workflows` 리포지토리의 [`azure-staticwebapp.yml`](https://github.com/actions/starter-workflows/blob/main/deployments/azure-staticwebapp.yml)을 참고하세요.
- 웹앱을 배포하는 데 사용한 액션은 공식 Azure [`Azure/static-web-apps-deploy`](https://github.com/Azure/static-web-apps-deploy) 액션입니다.
- Azure에 배포하는 GitHub Action 워크플로의 더 많은 예는 [actions-workflow-samples](https://github.com/Azure/actions-workflow-samples) 리포지토리를 참고하세요.
