<!-- 원문: https://docs.github.com/en/actions/how-tos/manage-runners/use-actions-runner-controller/use-arc-in-a-workflow | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 워크플로에서 Actions Runner Controller 러너 사용하기

워크플로 파일에서 Actions Runner Controller 러너를 사용하세요.

## 워크플로 파일에서 ARC 러너 사용하기

작업이 러너 스케일 세트에서 실행되도록 할당하려면 GitHub Actions 워크플로 파일에서 `runs-on` 키의 값으로 스케일 세트의 이름을 지정하면 됩니다.

예를 들어 다음 러너 스케일 세트 구성에서는 `INSTALLATION_NAME` 값이 `arc-runner-set`으로 설정되어 있습니다.

```bash
# Using a Personal Access Token (PAT)
INSTALLATION_NAME="arc-runner-set"
NAMESPACE="arc-runners"
GITHUB_CONFIG_URL="https://github.com/<your_enterprise/org/repo>"
GITHUB_PAT="<PAT>"
helm install "${INSTALLATION_NAME}" \
    --namespace "${NAMESPACE}" \
    --create-namespace \
    --set githubConfigUrl="${GITHUB_CONFIG_URL}" \
    --set githubConfigSecret.github_token="${GITHUB_PAT}" \
    oci://ghcr.io/actions/actions-runner-controller-charts/gha-runner-scale-set
```

워크플로에서 이 구성을 사용하려면 다음 예와 비슷하게 워크플로에서 `runs-on` 키의 값을 `arc-runner-set`으로 설정합니다.

```yaml
jobs:
  job_name:
    runs-on: arc-runner-set
```

## 러너 스케일 세트 이름 사용하기

러너 스케일 세트 이름은 해당 세트가 속한 러너 그룹 안에서 고유합니다. 같은 이름으로 여러 러너 스케일 세트를 배포하려면 서로 다른 러너 그룹에 속해야 합니다. 러너 스케일 세트 이름을 지정하는 방법에 대한 자세한 내용은 [Actions Runner Controller로 러너 스케일 세트 배포하기](deploy-runner-scale-sets.md)를 참고하세요.

러너 스케일 세트의 설치 이름을 사용하거나 [`values.yaml`](https://github.com/actions/actions-runner-controller/blob/master/charts/gha-runner-scale-set/values.yaml) 파일에서 `runnerScaleSetName` 필드의 값을 정의해 `runs-on` 대상으로 사용할 수 있습니다. 더 유연하게 작업을 라우팅할 수 있도록 스케일 세트에 여러 레이블을 할당할 수도 있습니다. 러너 스케일 세트의 레이블을 구성하려면 `values.yaml` 파일에서 `scaleSetLabels` 값을 설정하세요. 자세한 내용은 [Actions Runner Controller로 러너 스케일 세트 배포하기](deploy-runner-scale-sets.md)를 참고하세요.

## 레이블을 사용해 러너 스케일 세트를 대상으로 지정하기

러너 스케일 세트에 여러 레이블을 할당하고 이를 사용해 워크플로에서 러너를 대상으로 지정할 수도 있습니다. 러너 스케일 세트의 레이블을 구성하려면 `values.yaml` 파일에서 `scaleSetLabels` 값을 설정하세요.

```yaml
scaleSetLabels:
  - linux
  - gpu
  - private-network
```

특정 레이블이 있는 러너 스케일 세트를 대상으로 지정하려면 워크플로의 `runs-on` 키에 레이블을 배열로 지정하세요.

```yaml
jobs:
  job_name:
    runs-on: [linux, gpu, private-network]
```

## 법적 고지

일부 내용은 Apache-2.0 라이선스에 따라 https://github.com/actions/actions-runner-controller/ 에서 가져와 수정했습니다.

```text
Copyright 2019 Moto Ishizawa

Licensed under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License.
You may obtain a copy of the License at

    http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software
distributed under the License is distributed on an "AS IS" BASIS,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the License for the specific language governing permissions and
limitations under the License.
```
