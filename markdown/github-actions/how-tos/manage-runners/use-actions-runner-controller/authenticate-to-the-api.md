<!-- 원문: https://docs.github.com/en/actions/how-tos/manage-runners/use-actions-runner-controller/authenticate-to-the-api | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# GitHub API에 ARC 인증하기

Actions Runner Controller를 GitHub API에 인증하세요.

GitHub App을 사용하거나 개인용 액세스 토큰(클래식)을 사용해 Actions Runner Controller(ARC)를 GitHub API에 인증할 수 있습니다.

!!! note "Note"

    엔터프라이즈 수준의 러너에는 GitHub App을 사용해 인증할 수 없습니다. 자세한 내용은 [그룹으로 자체 호스팅 러너 접근 관리하기](../self-hosted-runners/manage-access.md)를 참고하세요.

## GitHub App으로 ARC 인증하기

1. 조직이 소유한 GitHub App을 만듭니다. 자세한 내용은 [GitHub App 등록하기](https://docs.github.com/en/apps/creating-github-apps/registering-a-github-app/registering-a-github-app)를 참고하세요. GitHub App을 다음과 같이 구성합니다.

    1. "Homepage URL"에 `https://github.com/actions/actions-runner-controller`를 입력합니다.

    1. "Permissions" 아래에서 **Repository permissions**를 클릭합니다. 그런 다음 드롭다운 메뉴를 사용해 다음 액세스 권한을 선택합니다.

        - **Administration:** Read and write

            !!! note "Note"

                `Administration: Read and write`는 Actions Runner Controller가 리포지토리 범위로 등록하도록 구성하는 경우에만 필요합니다. 조직 범위로 등록하는 데는 필요하지 않습니다.

        - **Metadata:** Read-only

    1. "Permissions" 아래에서 **Organization permissions**를 클릭합니다. 그런 다음 드롭다운 메뉴를 사용해 다음 액세스 권한을 선택합니다.

        - **Self-hosted runners:** Read and write

1. GitHub App을 만든 후 GitHub App의 페이지에서 "App ID" 값을 기록해 둡니다. 나중에 이 값을 사용합니다.
1. "Private keys" 아래에서 **Generate a private key**를 클릭하고 `.pem` 파일을 저장합니다. 나중에 이 키를 사용합니다.

1. 페이지 왼쪽 위 모서리의 메뉴에서 **Install app**을 클릭하고, 조직 옆의 **Install**을 클릭해 조직에 앱을 설치합니다.

1. 조직에서 설치 권한을 확인한 후 앱 설치 ID를 기록해 둡니다. 나중에 사용합니다. 앱 설치 ID는 다음 URL 형식의 앱 설치 페이지에서 찾을 수 있습니다.

    `https://github.com/organizations/ORGANIZATION/settings/installations/INSTALLATION_ID`

1. 이전 단계의 앱 ID, 설치 ID, 다운로드한 `.pem` 개인 키 파일을 Kubernetes에 시크릿으로 등록합니다.

    GitHub App의 값으로 Kubernetes 시크릿을 만들려면 다음 명령을 실행합니다.

    !!! note "Note"

        `gha-runner-scale-set` 차트가 설치된 것과 같은 네임스페이스에 시크릿을 만듭니다. 이 예에서는 빠른 시작 문서와 일치하도록 네임스페이스가 `arc-runners`입니다. 자세한 내용은 [Actions Runner Controller 시작하기](../../../tutorials/use-actions-runner-controller/get-started.md#configuring-a-runner-scale-set)를 참고하세요.

    ```bash
    kubectl create secret generic pre-defined-secret \
       --namespace=arc-runners \
       --from-literal=github_app_id=123456 \
       --from-literal=github_app_installation_id=654321 \
       --from-literal=github_app_private_key='-----BEGIN RSA PRIVATE KEY-----********'
    ```

    그런 다음 [`values.yaml`](https://github.com/actions/actions-runner-controller/blob/master/charts/gha-runner-scale-set/values.yaml) 파일 사본의 `githubConfigSecret` 속성을 사용해 시크릿 이름을 참조로 전달합니다.

    ```yaml
    githubConfigSecret: pre-defined-secret
    ```

    추가 Helm 구성 옵션은 ARC 리포지토리의 [`values.yaml`](https://github.com/actions/actions-runner-controller/blob/master/charts/gha-runner-scale-set/values.yaml)을 참고하세요.

## 개인용 액세스 토큰(클래식)으로 ARC 인증하기

ARC는 개인용 액세스 토큰(클래식)을 사용해 자체 호스팅 러너를 등록할 수 있습니다.

1. 필요한 범위가 있는 개인용 액세스 토큰(클래식)을 만듭니다. 필요한 범위는 러너를 리포지토리 수준에서 등록하는지 조직 수준에서 등록하는지에 따라 다릅니다. 개인용 액세스 토큰(클래식)을 만드는 방법에 대한 자세한 내용은 [개인용 액세스 토큰 관리하기](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens#creating-a-personal-access-token-classic)를 참고하세요.

    다음은 ARC 러너에 필요한 개인용 액세스 토큰 범위의 목록입니다.

    - 리포지토리 러너: `repo`
    - 조직 러너: `admin:org`

1. 개인용 액세스 토큰(클래식)의 값으로 Kubernetes 시크릿을 만들려면 다음 명령을 사용합니다.

    !!! note "Note"

        `gha-runner-scale-set` 차트가 설치된 것과 같은 네임스페이스에 시크릿을 만듭니다. 이 예에서는 빠른 시작 문서와 일치하도록 네임스페이스가 `arc-runners`입니다. 자세한 내용은 [Actions Runner Controller 시작하기](../../../tutorials/use-actions-runner-controller/get-started.md#configuring-a-runner-scale-set)를 참고하세요.

    ```bash
    kubectl create secret generic pre-defined-secret \
       --namespace=arc-runners \
       --from-literal=github_token='YOUR-PAT'
    ```

1. [`values.yaml`](https://github.com/actions/actions-runner-controller/blob/master/charts/gha-runner-scale-set/values.yaml) 파일 사본에서 시크릿 이름을 참조로 전달합니다.

    ```yaml
    githubConfigSecret: pre-defined-secret
    ```

    추가 Helm 구성 옵션은 ARC 리포지토리의 [`values.yaml`](https://github.com/actions/actions-runner-controller/blob/master/charts/gha-runner-scale-set/values.yaml)을 참고하세요.

## 세분화된 개인용 액세스 토큰으로 ARC 인증하기

ARC는 세분화된 개인용 액세스 토큰을 사용해 자체 호스팅 러너를 등록할 수 있습니다.

1. 필요한 범위가 있는 세분화된 개인용 액세스 토큰을 만듭니다. 필요한 범위는 러너를 리포지토리 수준에서 등록하는지 조직 수준에서 등록하는지에 따라 다릅니다. 세분화된 개인용 액세스 토큰을 만드는 방법에 대한 자세한 내용은 [개인용 액세스 토큰 관리하기](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens#creating-a-fine-grained-personal-access-token)를 참고하세요.

    다음은 ARC 러너에 필요한 개인용 액세스 토큰 범위의 목록입니다.

    - 리포지토리 러너:

        - **Administration:** Read and write

    - 조직 러너:

        - **Administration:** Read
        - **Self-hosted runners:** Read and write

1. 세분화된 개인용 액세스 토큰의 값으로 Kubernetes 시크릿을 만들려면 다음 명령을 사용합니다.

    !!! note "Note"

        `gha-runner-scale-set` 차트가 설치된 것과 같은 네임스페이스에 시크릿을 만듭니다. 이 예에서는 빠른 시작 문서와 일치하도록 네임스페이스가 `arc-runners`입니다. 자세한 내용은 [Actions Runner Controller 시작하기](../../../tutorials/use-actions-runner-controller/get-started.md#configuring-a-runner-scale-set)를 참고하세요.

    ```bash
    kubectl create secret generic pre-defined-secret \
       --namespace=arc-runners \
       --from-literal=github_token='YOUR-PAT'
    ```

1. [`values.yaml`](https://github.com/actions/actions-runner-controller/blob/master/charts/gha-runner-scale-set/values.yaml) 파일 사본에서 시크릿 이름을 참조로 전달합니다.

    ```yaml
    githubConfigSecret: pre-defined-secret
    ```

    추가 Helm 구성 옵션은 ARC 리포지토리의 [`values.yaml`](https://github.com/actions/actions-runner-controller/blob/master/charts/gha-runner-scale-set/values.yaml)을 참고하세요.

## 볼트 시크릿으로 ARC 인증하기

!!! note "Note"

    볼트 통합은 현재 Azure Key Vault를 지원하는 공개 미리 보기로 사용할 수 있습니다.

gha-runner-scale-set 버전 0.12.0부터 ARC는 외부 볼트에서 GitHub 자격 증명을 가져오는 기능을 지원합니다. 볼트 통합은 러너 스케일 세트별로 구성됩니다. 즉, 보안 및 운영 요구 사항에 따라 일부 스케일 세트는 Kubernetes 시크릿을 사용하고 다른 스케일 세트는 볼트 기반 시크릿을 사용하도록 실행할 수 있습니다.

### 볼트 통합 활성화하기

러너 스케일 세트에 볼트 통합을 활성화하려면 다음과 같이 합니다.

1. `values.yaml` 파일에서 볼트에 저장된 시크릿 키의 이름으로 **`githubConfigSecret` 필드를 설정합니다**. 이 값은 문자열이어야 합니다.
1. `values.yaml` 파일의 **`keyVault` 섹션의 주석 처리를 제거하고** 적절한 공급자와 액세스 세부 정보로 구성합니다.
1. 컨트롤러와 리스너 모두에 **필요한 인증서**(`.pfx`)를 제공합니다. 다음과 같은 방법으로 할 수 있습니다.
    *인증서를 포함해 컨트롤러 이미지를 다시 빌드하거나,
    *`listenerTemplate`과 `controllerManager` 필드를 사용해 컨트롤러와 리스너 모두에 인증서를 볼륨으로 마운트합니다.

### 시크릿 형식

Azure Key Vault에 저장된 시크릿은 JSON 형식이어야 합니다. 구조는 사용하는 인증 유형에 따라 다릅니다.

#### 예: GitHub 토큰

```json
{
  "github_token": "TOKEN"
}
```

#### 예: GitHub App

```json
{
  "github_app_id": "APP_ID_OR_CLIENT_ID",
  "github_app_installation_id": "INSTALLATION_ID",
  "github_app_private_key": "PRIVATE_KEY"
}
```

### 볼트 통합을 위한 `values.yaml` 구성하기

인증서는 .pfx 파일로 저장되고 컨테이너의 /akv/cert.pfx에 마운트됩니다. 다음은 이 인증서를 인증에 사용하도록 keyVault 섹션을 구성하는 방법의 예입니다.

```yaml
keyVault:
  type: "azure_key_vault"
  proxy:
    https:
      url: "PROXY_URL"
      credentialSecretRef: "PROXY_CREDENTIALS_SECRET_NAME"
    http: {}
    noProxy: []
  azureKeyVault:
    clientId: <AZURE_CLIENT_ID>
    tenantId: <AZURE_TENANT_ID>
    url: <AZURE_VAULT_URL>
    certificatePath: "/akv/cert.pfx"
```

### 컨트롤러와 리스너에 인증서 제공하기

ARC가 볼트에 인증하려면 `.pfx` 인증서가 필요합니다. 컨트롤러를 설치하는 동안 이 인증서를 컨트롤러와 리스너 구성 요소 모두에서 사용할 수 있게 해야 합니다.
`values.yaml` 파일의 `controllerManager`와 `listenerTemplate` 필드를 사용해 인증서를 볼륨으로 마운트하면 됩니다.

```yaml
volumes:
  - name: cert-volume
    secret:
      secretName: my-cert-secret
volumeMounts:
  - mountPath: /akv
    name: cert-volume
    readOnly: true

listenerTemplate:
  volumeMounts:
    - name: cert-volume
      mountPath: /akv/certs
      readOnly: true
  volumes:
    - name: cert-volume
      secret:
        secretName: my-cert-secret
```

아래 코드는 스케일 세트 `values.yml` 파일의 예입니다.

```yaml
listenerTemplate:
  spec:
    containers:
      - name: listener
        volumeMounts:
          - name: cert-volume
            mountPath: /akv
            readOnly: true
    volumes:
      - name: cert-volume
        secret:
          secretName: my-cert-secret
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
