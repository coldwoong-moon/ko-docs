<!-- 원문: https://docs.langchain.com/langsmith/profile-configuration | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 프로필 설정

로컬 프로필 파일로 LangSmith SDK의 자격 증명과 엔드포인트를 설정합니다.

LangSmith SDK 프로필을 사용하면 셸 세션마다 같은 환경 변수를 설정하는 대신 [API 키](create-account-api-key.md), 엔드포인트, 워크스페이스 ID를 재사용 가능한 JSON 파일에 보관할 수 있습니다.

다음과 같은 경우에 프로필을 사용하세요.

- [LangSmith Cloud 리전](https://docs.langchain.com/langsmith/cloud-regions), 셀프 호스팅 인스턴스, [워크스페이스](administration-overview.md#workspaces) 사이를 자주 전환합니다.
- 원격 런타임이 마운트된 파일에서 같은 SDK 설정을 불러오게 하고 싶습니다.

!!! warning

    프로필 파일에는 API 키와 OAuth 갱신 토큰이 들어 있을 수 있습니다. 소스 관리에 커밋하거나, 컨테이너 이미지에 포함하거나, 로그에 출력하지 마세요. 다른 자격 증명과 똑같이 주의해서 저장하고 마운트하세요.

## 최소 버전

프로필 지원은 다음 릴리스에서 사용할 수 있습니다.

| 도구 또는 SDK | 최소 버전 |
| --- | --- |
| LangSmith CLI 프로필 명령 | `v0.2.26` |
| `langsmith auth login` | `v0.2.30` |
| Go SDK | `v0.7.0` |
| Python SDK | `v0.8.1` |
| TypeScript SDK | `v0.6.1` |
| Java SDK | `v0.1.0-beta.3` |

## 프로필 파일 위치

기본적으로 [SDK](reference.md)는 다음 위치에서 프로필 파일을 찾습니다.

```text
~/.langsmith/config.json
```

다른 경로를 사용하려면 `LANGSMITH_CONFIG_FILE`을 설정합니다.

```shell
export LANGSMITH_CONFIG_FILE=/path/to/langsmith-config.json
```

TypeScript SDK는 Node.js와 유사한 런타임에서만 프로필을 불러옵니다. 브라우저와 웹 워커 런타임은 파일 시스템에 접근할 수 없으므로 이러한 환경에서는 설정을 명시적으로 전달하세요.

## 프로필 파일 만들기

`profiles` 객체가 있는 `~/.langsmith/config.json`을 만듭니다. 각 프로필에는 다음을 정의할 수 있습니다.

| 필드 | 설명 |
| --- | --- |
| `api_url` | LangSmith API 엔드포인트. `LANGSMITH_ENDPOINT`에 사용할 값과 같은 값을 사용합니다. |
| `api_key` | LangSmith API 키. [계정과 API 키 만들기](create-account-api-key.md)를 참고하세요. |
| `workspace_id` | 워크스페이스 ID. API 키가 여러 워크스페이스에 접근할 수 있을 때 필요합니다. |
| `oauth` | LangSmith 도구가 만든 OAuth 토큰 메타데이터. |

```json
{
  "current_profile": "dev",
  "profiles": {
    "dev": {
      "api_url": "https://api.smith.langchain.com",
      "api_key": "<LANGSMITH_API_KEY>",
      "workspace_id": "<WORKSPACE_ID>"
    },
    "eu": {
      "api_url": "https://eu.api.smith.langchain.com",
      "api_key": "<EU_LANGSMITH_API_KEY>",
      "workspace_id": "<EU_WORKSPACE_ID>"
    },
    "apac": {
      "api_url": "https://apac.api.smith.langchain.com",
      "api_key": "<APAC_LANGSMITH_API_KEY>",
      "workspace_id": "<APAC_WORKSPACE_ID>"
    }
  }
}
```

자신만 읽을 수 있도록 파일 권한을 제한합니다.

```shell
chmod 600 ~/.langsmith/config.json
```

## 프로필 선택하기

SDK는 다음 순서로 프로필을 선택합니다.

1. 설정되어 있으면 `LANGSMITH_PROFILE`.
1. 설정되어 있으면 프로필 파일의 `current_profile`.
1. 있으면 이름이 `default`인 프로필.

예를 들면 다음과 같습니다.

```shell
export LANGSMITH_PROFILE=eu
```

[LangSmith CLI](langsmith-cli.md)는 전역 `--profile` 플래그도 받으며, 해당 명령에서 `LANGSMITH_PROFILE`보다 우선합니다.

```shell
langsmith --profile eu project list
```

## CLI로 프로필 관리하기

[LangSmith CLI](langsmith-cli.md)를 사용하면 JSON 파일을 직접 편집하지 않고 프로필을 만들고, 살펴보고, 전환하고, 삭제할 수 있습니다.

기존 API 키로 API 키 프로필을 만들려면 다음과 같이 합니다.

```shell
export LANGSMITH_API_KEY=<LANGSMITH_API_KEY>
langsmith profile create dev \
  --workspace-id <WORKSPACE_ID> \
  --set-current
```

키와 엔드포인트를 플래그로 전달할 수도 있습니다. 셸 기록에 명령 플래그가 남을 수 있으므로 공유 컴퓨터에서는 환경 변수를 사용하는 것이 좋습니다.

```shell
langsmith profile create eu \
  --api-key <EU_LANGSMITH_API_KEY> \
  --api-url https://eu.api.smith.langchain.com \
  --workspace-id <EU_WORKSPACE_ID>
```

자주 사용하는 프로필 명령:

| 명령 | 설명 |
| --- | --- |
| `langsmith profile list` | 저장된 프로필을 나열합니다. 별칭: `langsmith profile ls`. |
| `langsmith profile show <name>` | 저장된 프로필을 표시합니다. 비밀 값은 출력에서 가려집니다. |
| `langsmith profile use <name>` | 프로필 파일의 `current_profile`을 설정합니다. |
| `langsmith profile set-workspace <workspace-id>` | 선택한 프로필의 기본 워크스페이스를 설정합니다. |
| `langsmith profile delete <name>` | 저장된 프로필을 삭제합니다. |

기본 출력은 사람이 읽기 쉬운 표입니다. 스크립트용 출력에는 `--format json`을 사용하세요.

```shell
langsmith --format json profile list
```

## `langsmith auth login`으로 인증하기

API 키 프로필을 직접 만드는 대신 OAuth로 인증하려면 `langsmith auth login`을 실행합니다. 이 명령은 브라우저 기반 기기 인가 흐름을 시작하고, 선택한 프로필에 OAuth 토큰을 저장하고, 그 프로필을 현재 프로필로 설정합니다.

!!! note

    `langsmith auth login`은 LangSmith CLI `v0.2.46` 이상부터 셀프 호스팅 인스턴스에서도 동작합니다. 단, 배포가 LangSmith `0.16` 이상이고 OAuth 인가 서버가 활성화되어 있어야 합니다. Helm 차트에 `config.hostname`이 설정되어 있고 서명용 JWKS가 설정되어 있으면(`config.signingJwks` 또는 `config.existingSecretName`의 `langsmith_signing_jwks` 키) OAuth 인가 서버가 자동으로 활성화됩니다. **두 조건이 모두** 필요합니다. 이전 배포이거나 서명용 JWKS가 설정되지 않았다면 대신 API 키 프로필을 만드세요.

```shell
langsmith auth login
```

`--profile`이나 `LANGSMITH_PROFILE`로 프로필을 선택합니다.

```shell
langsmith auth login --profile dev
```

셀프 호스팅 인스턴스에는 기본 URL을 전달합니다. CLI는 배포의 인가 서버 메타데이터를 읽어 OAuth 엔드포인트를 찾습니다.

```shell
langsmith auth login --api-url https://langsmith.example.com --profile self-hosted
```

셀프 호스팅 OAuth 로그인에는 서명용 JWKS가 있는 Helm 차트 `0.16.0` 이상이 필요합니다. 설정 단계는 [서명용 JWKS 설정하기](https://docs.langchain.com/langsmith/kubernetes#configure-a-signing-jwks)를 참고하세요. 그렇지 않으면 API 키 프로필을 만드세요.

헤드리스 환경에서는 브라우저가 자동으로 열리지 않게 하고 워크스페이스 ID를 전달합니다.

```shell
langsmith auth login \
  --profile prod \
  --no-browser \
  --workspace-id <WORKSPACE_ID>
```

`langsmith auth login`은 다음 순서로 프로필 이름을 선택합니다.

1. 전달되었으면 `--profile`.
1. 설정되어 있으면 `LANGSMITH_PROFILE`.
1. 설정되어 있으면 프로필 파일의 `current_profile`.
1. `default`.

API URL은 다음 순서로 선택합니다.

1. 전달되었으면 `--api-url`.
1. 설정되어 있으면 `LANGSMITH_ENDPOINT`.
1. 있으면 선택한 프로필의 `api_url`.
1. 기본 LangSmith Cloud 엔드포인트.

로그인하고 나면 CLI와 SDK가 저장된 프로필을 사용할 수 있습니다. CLI는 필요할 때 OAuth 토큰을 갱신하고 갱신된 토큰 필드를 프로필 파일에 다시 씁니다. SDK도 환경 변수나 생성자에 API 키 인증이 설정되지 않았을 때 프로필의 OAuth 액세스 토큰을 사용합니다.

## 프로필 값 재정의하기

명시적인 클라이언트 생성자 인수와 환경 변수는 프로필 값보다 우선합니다.

| 설정 | 우선순위 |
| --- | --- |
| 엔드포인트 | 생성자의 `api_url` 또는 `apiUrl`, 그다음 `LANGSMITH_ENDPOINT`, 그다음 프로필의 `api_url`, 그다음 기본 LangSmith Cloud 엔드포인트. |
| 인증 | 생성자의 API 키, 그다음 `LANGSMITH_API_KEY`, 그다음 프로필의 OAuth 액세스 토큰, 그다음 프로필의 `api_key`. |
| 워크스페이스 | 생성자의 `workspace_id` 또는 `workspaceId`, 그다음 `LANGSMITH_WORKSPACE_ID`, 그다음 프로필의 `workspace_id`. |

이전의 `LANGCHAIN_API_KEY`, `LANGCHAIN_ENDPOINT`, `LANGCHAIN_WORKSPACE_ID` 별칭도 여전히 동작하지만, 새로 설정할 때는 `LANGSMITH_*` 이름을 사용하는 것이 좋습니다.

프로필에 `oauth.access_token`과 `api_key`가 모두 있으면 SDK는 OAuth 액세스 토큰을 먼저 사용합니다. OAuth 갱신 토큰이 있고 액세스 토큰이 만료되었거나 곧 만료된다면, SDK는 토큰을 갱신하고 업데이트된 토큰 필드를 프로필 파일에 다시 쓸 수 있습니다.

!!! note

    프로필 파일을 읽기 전용으로 마운트하면 OAuth 토큰을 갱신해도 업데이트된 토큰을 저장할 수 없습니다. 읽기 전용 마운트는 API 키 프로필에 적합합니다. 의도적으로 OAuth 토큰 갱신에 의존할 때만 쓰기 가능한 마운트를 사용하세요.

## 코드에서 프로필 사용하기

프로필 파일이 있으면 평소처럼 클라이언트를 만듭니다.

=== "Python"

    ```python
    from langsmith import Client

    client = Client()
    ```

코드에서 프로필을 재정의하려면 값을 명시적으로 전달합니다.

=== "Python"

    ```python
    from langsmith import Client

    client = Client(api_key="<LANGSMITH_API_KEY>")
    ```

## 원격 런타임에 프로필 마운트하기

원격 런타임에서는 프로필 파일을 시크릿 파일로 마운트하고 `LANGSMITH_CONFIG_FILE`을 마운트된 경로로 설정합니다. 파일을 이미지나 저장소에 복사하지 마세요.

### Docker

로컬 프로필 디렉터리를 컨테이너에 마운트합니다.

```shell
docker run --rm \
  -e LANGSMITH_CONFIG_FILE=/home/app/.langsmith/config.json \
  -e LANGSMITH_PROFILE=prod \
  -v "$HOME/.langsmith:/home/app/.langsmith:ro" \
  my-image
```

프로필이 OAuth 갱신 토큰을 사용할 때만 읽기-쓰기 마운트를 사용합니다.

```shell
docker run --rm \
  -e LANGSMITH_CONFIG_FILE=/home/app/.langsmith/config.json \
  -e LANGSMITH_PROFILE=prod \
  -v "$HOME/.langsmith:/home/app/.langsmith" \
  my-image
```

### Kubernetes

프로필 파일로 Kubernetes 시크릿을 만듭니다.

```shell
kubectl create secret generic langsmith-profile \
  --from-file=config.json="$HOME/.langsmith/config.json"
```

시크릿을 마운트하고 SDK가 이를 가리키게 합니다.

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: app
spec:
  template:
    spec:
      containers:
        - name: app
          image: my-image
          env:
            - name: LANGSMITH_CONFIG_FILE
              value: /var/run/langsmith/config.json
            - name: LANGSMITH_PROFILE
              value: prod
          volumeMounts:
            - name: langsmith-profile
              mountPath: /var/run/langsmith
              readOnly: true
      volumes:
        - name: langsmith-profile
          secret:
            secretName: langsmith-profile
```

Kubernetes 시크릿 볼륨은 읽기 전용입니다. 이 패턴에는 API 키 프로필을 사용하고, OAuth 프로필이 토큰을 갱신하고 저장해야 한다면 쓰기 가능한 시크릿 동기화 메커니즘을 사용하세요.

### 원격 개발과 CI

원격 개발 환경이나 CI 작업에서는 프로필 JSON을 플랫폼의 시크릿 저장소에 저장하고, 런타임에 임시 파일로 쓴 다음, `LANGSMITH_CONFIG_FILE`을 그 파일 경로로 설정하세요.

```shell
mkdir -p "$RUNNER_TEMP/langsmith"
printf '%s' "$LANGSMITH_PROFILE_JSON" > "$RUNNER_TEMP/langsmith/config.json"
chmod 600 "$RUNNER_TEMP/langsmith/config.json"
export LANGSMITH_CONFIG_FILE="$RUNNER_TEMP/langsmith/config.json"
export LANGSMITH_PROFILE=prod
```

호스팅된 [LangSmith Cloud](https://docs.langchain.com/langsmith/cloud)에서는 플랫폼이 시크릿 파일 마운트를 명시적으로 지원하지 않는 한 이 값을 환경 변수나 [워크스페이스 시크릿](https://docs.langchain.com/langsmith/workspace-secrets)으로 설정하세요.
