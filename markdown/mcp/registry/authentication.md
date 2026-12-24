<!-- 원문: https://modelcontextprotocol.io/registry/authentication | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 공식 MCP 레지스트리에 게시할 때 인증하는 방법

!!! note "Note"

    MCP 레지스트리는 현재 프리뷰 단계입니다. 정식 출시 전에 호환성이 깨지는 변경이나 데이터 초기화가 있을 수 있습니다. 문제가 발생하면 [GitHub](https://github.com/modelcontextprotocol/registry/issues)에 신고해 주세요.

공식 MCP 레지스트리에 게시하기 전에 반드시 인증해야 합니다. MCP 레지스트리는 여러 인증 방법을 지원합니다. 어떤 인증 방법을 선택하는지에 따라 서버 이름의 네임스페이스가 결정됩니다.

GitHub 기반 인증을 선택하면 `server.json`에 있는 서버 이름은 반드시 `io.github.username/*`(또는 `io.github.orgname/*`) 형식이어야 합니다(**MUST**). 예를 들면 `io.github.alice/weather-server`입니다.

도메인 기반 인증을 선택하면 `server.json`에 있는 서버 이름은 반드시 `com.example.*/*` 형식이어야 합니다(**MUST**). 여기서 `com.example`은 도메인 이름의 역방향 DNS 형식입니다. 예를 들면 `io.modelcontextprotocol/everything`입니다.

| 인증 | 이름 형식 | 이름 예시 |
| --- | --- | --- |
| GitHub 기반 | `io.github.username/*` 또는 `io.github.orgname/*` | `io.github.alice/weather-server` |
| 도메인 기반 | `com.example.*/*` | `io.modelcontextprotocol/everything` |

## GitHub 인증

GitHub 인증은 `mcp-publisher` CLI 도구가 시작하는 OAuth 흐름을 사용합니다.

GitHub 인증을 수행하려면 서버 프로젝트 디렉터리로 이동해 다음을 실행합니다.

```bash
mcp-publisher login github
```

다음과 같은 출력이 표시됩니다.

```text title="Output"
Logging in with github...

To authenticate, please:
1. Go to: https://github.com/login/device
2. Enter code: ABCD-1234
3. Authorize this application
Waiting for authorization...
```

링크를 방문해 안내를 따르고, 터미널에 출력된 인증 코드(예: 위 출력의 `ABCD-1234`)를 입력합니다. 완료한 뒤 터미널로 돌아가면 다음과 같은 출력이 표시됩니다.

```text title="Output"
Successfully authenticated!
✓ Successfully logged in
```

### 개인 네임스페이스와 조직 네임스페이스

GitHub 인증은 항상 개인 네임스페이스인 `io.github.<your-username>/*`를 부여합니다.

**조직** 네임스페이스(`io.github.<orgname>/*`)로 게시하려면 반드시 그 조직의 **Owner**여야 합니다. 일반 조직 멤버십만으로는 더 이상 충분하지 않습니다. 레지스트리는 멤버십 역할을 확인하고 관리자에게만 조직 네임스페이스를 부여합니다. 이렇게 하면 단순히 조직에 속해 있을 뿐인 사람이 조직의 이름으로 서버를 게시하거나 덮어쓰는 일을 막을 수 있습니다.

!!! warning "Warning"

    **현재 `mcp-publisher login github`로는 조직 네임스페이스에 게시할 수 없습니다.**

    대화형 디바이스 흐름은 GitHub App을 대상으로 인증하는데, GitHub App 사용자 토큰은 조직 멤버십을 읽을 수 없습니다. GitHub가 빈 목록을 반환하므로 레지스트리는 소유한 조직이 없다고 보고 개인 네임스페이스만 부여합니다. 이 문제는 조직에서의 역할이나 멤버십 공개 여부와 관계없이 모두에게 영향을 줍니다. 추적 이슈: [#1468](https://github.com/modelcontextprotocol/registry/issues/1468).

    지금 조직 서버를 게시하려면 조직 역할을 증명할 수 있는 다음 두 가지 방법 중 하나를 사용합니다.

    - **[GitHub Actions](github-actions.md)**: OIDC를 통해 게시하므로 영향을 받지 않습니다.
    - **개인 액세스 토큰(PAT)**: 아래 요구 사항을 충족하는 토큰으로 `mcp-publisher login github --token <YOUR_TOKEN>`을 실행합니다.

(CI에서, 또는 위 제한을 우회하기 위해) 개인 액세스 토큰으로 인증하는 경우 레지스트리가 그 토큰으로 조직 역할을 읽을 수 있어야 합니다. 읽을 수 없는 토큰이라도 개인 네임스페이스에는 게시할 수 있지만, 조직 게시는 별다른 표시 없이 사용할 수 없게 됩니다. 정확한 요구 사항은 토큰 유형에 따라 다릅니다.

- **Classic PAT**: `read:org` 스코프를 부여합니다.
- **Fine-grained PAT**: **Organization permissions → Members → Read-only** 권한(`read:org`에 해당하는 세분화된 권한)을 부여합니다. 이 권한이 없으면 GitHub가 해당 토큰에 조직 멤버십을 반환하지 않으므로 개인 네임스페이스만 받게 됩니다. Fine-grained PAT는 단일 리소스 소유자에 묶여 있으므로 토큰을 만든 대상 조직만 볼 수 있습니다.

어느 쪽이든 토큰에 저장소 스코프는 **필요하지 않습니다**. 레지스트리는 코드를 읽거나 쓰지 않습니다.

## DNS 인증

DNS 인증은 DNS TXT 레코드에 의존하는 도메인 기반 인증 방법입니다.

!!! warning "Warning"

    TXT 레코드는 반드시 도메인의 **정점(apex)**(예: `example.com`)에 두어야 하며, `_mcp-auth.example.com`이나 `_mcp-registry.example.com` 같은 셀렉터 아래에 두면 **안 됩니다**. MCP DNS 인증은 DKIM 방식(셀렉터)이 아니라 SPF 방식(정점)의 배치를 따릅니다. 레코드를 셀렉터 아래에 두면 레지스트리가 레코드를 찾지 못하고 일반적인 서명 오류와 함께 인증이 실패합니다.

    키를 교체할 때는 정점에서 이전 TXT 레코드를 제거하는 것도 잊지 마세요. 오래된 레코드가 남아 있으면 그 레코드를 먼저 시도하므로 확인이 실패합니다.

`mcp-publisher` CLI 도구로 DNS 인증을 수행하려면 서버 프로젝트 디렉터리에서 다음 명령을 실행해 공개 키와 비공개 키 쌍을 기반으로 TXT 레코드를 생성합니다.

!!! note "Note"

    Ed25519 코드 경로에는 **OpenSSL 3.0 이상**이 필요합니다. macOS에는 기본적으로 LibreSSL(시스템 `openssl` 바이너리)이 들어 있는데, LibreSSL은 `genpkey`에서 Ed25519를 구현하지 않으므로 `Algorithm Ed25519 not found` 오류로 실패합니다. macOS에서는 OpenSSL 3을 설치하고(`brew install openssl@3`) 명시적으로 호출합니다. 예를 들어 아래 명령에서 `openssl`을 `/opt/homebrew/opt/openssl@3/bin/openssl`(Apple Silicon)이나 `/usr/local/opt/openssl@3/bin/openssl`(Intel)로 바꿉니다. ECDSA P-384 코드 경로는 LibreSSL에서도 동작합니다.

=== "Ed25519"

    ```bash
    MY_DOMAIN="example.com"

    # Generate public/private key pair using Ed25519
    openssl genpkey -algorithm Ed25519 -out key.pem

    # Generate TXT record
    PUBLIC_KEY="$(openssl pkey -in key.pem -pubout -outform DER | tail -c 32 | base64)"
    echo "${MY_DOMAIN}. IN TXT \"v=MCPv1; k=ed25519; p=${PUBLIC_KEY}\""
    ```

=== "ECDSA P-384"

    ```bash
    MY_DOMAIN="example.com"

    # Generate public/private key pair using ECDSA P-384
    openssl genpkey -algorithm EC -pkeyopt ec_paramgen_curve:secp384r1 -out key.pem

    # Generate TXT record
    PUBLIC_KEY="$(openssl ec -in key.pem -text -noout -conv_form compressed | grep -A4 "pub:" | tail -n +2 | tr -d ' :\n' | xxd -r -p | base64)"
    echo "${MY_DOMAIN}. IN TXT \"v=MCPv1; k=ecdsap384; p=${PUBLIC_KEY}\""
    ```

=== "Google KMS"

    ```bash
    MY_DOMAIN="example.com"
    MY_PROJECT="myproject"
    MY_KEYRING="mykeyring"
    MY_KEY_NAME="mykey"

    # Log in using gcloud CLI (https://cloud.google.com/sdk/docs/install)
    gcloud auth login

    # Set default project
    gcloud config set project "${MY_PROJECT}"

    # Create a keyring in your project
    gcloud kms keyrings create "${MY_KEYRING}" --location global

    # Create an Ed25519 signing key
    gcloud kms keys create "${MY_KEY_NAME}" --default-algorithm=ec-sign-ed25519 --purpose=asymmetric-signing --keyring="${MY_KEYRING}" --location=global

    # Enable Application Default Credentials (ADC) so the publisher tool can sign
    gcloud auth application-default login

    # Attempt login to show the public key
    mcp-publisher login dns google-kms --domain="${MY_DOMAIN}" --resource="projects/${MY_PROJECT}/locations/global/keyRings/${MY_KEYRING}/cryptoKeys/${MY_KEY_NAME}/cryptoKeyVersions/1"

    # Copy the "Expected proof record":
    # ${MY_DOMAIN}. IN TXT "v=MCPv1; k=ed25519; p=${PUBLIC_KEY}"
    ```

=== "Azure Key Vault"

    ```bash
    MY_DOMAIN="example.com"
    MY_SUBSCRIPTION="subscription name or ID"
    MY_RESOURCE_GROUP="MyResourceGroup"
    MY_KEY_VAULT="MyKeyVault"
    MY_KEY_NAME="MyKey"

    # Log in using Azure CLI (https://learn.microsoft.com/en-us/cli/azure/install-azure-cli)
    az login

    # Set default subscription
    az account set --subscription "${MY_SUBSCRIPTION}"

    # Create a resource group
    az group create --location westus --resource-group "${MY_RESOURCE_GROUP}"

    # Create a key vault
    az keyvault create --name "${MY_KEY_VAULT}" --location westus --resource-group "${MY_RESOURCE_GROUP}"

    # Create an ECDSA P-384 signing key
    az keyvault key create --name "${MY_KEY_NAME}" --vault-name "${MY_KEY_VAULT}" --curve P-384

    # Attempt login to show the public key
    mcp-publisher login dns azure-key-vault --domain="${MY_DOMAIN}" --vault "${MY_KEY_VAULT}" --key "${MY_KEY_NAME}"

    # Copy the "Expected proof record":
    # ${MY_DOMAIN}. IN TXT "v=MCPv1; k=ecdsap384; p=${PUBLIC_KEY}"
    ```

그런 다음 DNS 제공업체의 제어판에서 TXT 레코드를 추가합니다. TXT 레코드가 전파되는 데 몇 분이 걸릴 수 있습니다. TXT 레코드가 전파된 뒤 `mcp-publisher login` 명령으로 로그인합니다.

=== "Ed25519"

    ```bash
    MY_DOMAIN="example.com"

    PRIVATE_KEY="$(openssl pkey -in key.pem -noout -text | grep -A3 "priv:" | tail -n +2 | tr -d ' :\n')"
    mcp-publisher login dns --domain "${MY_DOMAIN}" --private-key "${PRIVATE_KEY}"
    ```

=== "ECDSA P-384"

    ```bash
    MY_DOMAIN="example.com"

    PRIVATE_KEY="$(openssl ec -in key.pem -noout -text | grep -A4 "priv:" | tail -n +2 | tr -d ' :\n')"
    mcp-publisher login dns --algorithm ecdsap384 --domain "${MY_DOMAIN}" --private-key "${PRIVATE_KEY}"
    ```

=== "Google KMS"

    ```bash
    MY_DOMAIN="example.com"
    MY_PROJECT="myproject"
    MY_KEYRING="mykeyring"
    MY_KEY_NAME="mykey"

    mcp-publisher login dns google-kms --domain="${MY_DOMAIN}" --resource="projects/${MY_PROJECT}/locations/global/keyRings/${MY_KEYRING}/cryptoKeys/${MY_KEY_NAME}/cryptoKeyVersions/1"
    ```

=== "Azure Key Vault"

    ```bash
    MY_DOMAIN="example.com"
    MY_KEY_VAULT="MyKeyVault"
    MY_KEY_NAME="MyKey"

    mcp-publisher login dns azure-key-vault --domain="${MY_DOMAIN}" --vault "${MY_KEY_VAULT}" --key "${MY_KEY_NAME}"
    ```

## HTTP 인증

HTTP 인증은 도메인에 호스팅한 `/.well-known/mcp-registry-auth` 파일에 의존하는 도메인 기반 인증 방법입니다. 예를 들면 `https://example.com/.well-known/mcp-registry-auth`입니다.

`mcp-publisher` CLI 도구로 HTTP 인증을 수행하려면 서버 프로젝트 디렉터리에서 다음 명령을 실행해 공개 키와 비공개 키 쌍을 기반으로 `mcp-registry-auth` 파일을 생성합니다.

!!! note "Note"

    DNS 인증과 마찬가지로 Ed25519 코드 경로에는 **OpenSSL 3.0 이상**이 필요합니다. macOS의 시스템 LibreSSL은 `genpkey`에서 Ed25519를 지원하지 않습니다. macOS에서의 우회 방법은 [DNS 인증](#dns-authentication) 절의 참고 사항을 확인하세요.

=== "Ed25519"

    ```bash
    # Generate public/private key pair using Ed25519
    openssl genpkey -algorithm Ed25519 -out key.pem

    # Generate mcp-registry-auth file
    PUBLIC_KEY="$(openssl pkey -in key.pem -pubout -outform DER | tail -c 32 | base64)"
    echo "v=MCPv1; k=ed25519; p=${PUBLIC_KEY}" > mcp-registry-auth
    ```

=== "ECDSA P-384"

    ```bash
    # Generate public/private key pair using ECDSA P-384
    openssl genpkey -algorithm EC -pkeyopt ec_paramgen_curve:secp384r1 -out key.pem

    # Generate mcp-registry-auth file
    PUBLIC_KEY="$(openssl ec -in key.pem -text -noout -conv_form compressed | grep -A4 "pub:" | tail -n +2 | tr -d ' :\n' | xxd -r -p | base64)"
    echo "v=MCPv1; k=ecdsap384; p=${PUBLIC_KEY}" > mcp-registry-auth
    ```

=== "Google KMS"

    ```bash
    MY_DOMAIN="example.com"
    MY_PROJECT="myproject"
    MY_KEYRING="mykeyring"
    MY_KEY_NAME="mykey"

    # Log in using gcloud CLI (https://cloud.google.com/sdk/docs/install)
    gcloud auth login

    # Set default project
    gcloud config set project "${MY_PROJECT}"

    # Create a keyring in your project
    gcloud kms keyrings create "${MY_KEYRING}" --location global

    # Create an Ed25519 signing key
    gcloud kms keys create "${MY_KEY_NAME}" --default-algorithm=ec-sign-ed25519 --purpose=asymmetric-signing --keyring="${MY_KEYRING}" --location=global

    # Enable Application Default Credentials (ADC) so the publisher tool can sign
    gcloud auth application-default login

    # Attempt login to show the public key
    mcp-publisher login http google-kms --domain="${MY_DOMAIN}" --resource="projects/${MY_PROJECT}/locations/global/keyRings/${MY_KEYRING}/cryptoKeys/${MY_KEY_NAME}/cryptoKeyVersions/1"

    # Copy the "Expected proof record" to `./mcp-registry-auth`:
    # v=MCPv1; k=ed25519; p=${PUBLIC_KEY}
    ```

=== "Azure Key Vault"

    ```bash
    MY_DOMAIN="example.com"
    MY_SUBSCRIPTION="subscription name or ID"
    MY_RESOURCE_GROUP="MyResourceGroup"
    MY_KEY_VAULT="MyKeyVault"
    MY_KEY_NAME="MyKey"

    # Log in using Azure CLI (https://learn.microsoft.com/en-us/cli/azure/install-azure-cli)
    az login

    # Set default subscription
    az account set --subscription "${MY_SUBSCRIPTION}"

    # Create a resource group
    az group create --location westus --resource-group "${MY_RESOURCE_GROUP}"

    # Create a key vault
    az keyvault create --name "${MY_KEY_VAULT}" --location westus --resource-group "${MY_RESOURCE_GROUP}"

    # Create an ECDSA P-384 signing key
    az keyvault key create --name "${MY_KEY_NAME}" --vault-name "${MY_KEY_VAULT}" --curve P-384

    # Attempt login to show the public key
    mcp-publisher login http azure-key-vault --domain="${MY_DOMAIN}" --vault "${MY_KEY_VAULT}" --key "${MY_KEY_NAME}"

    # Copy the "Expected proof record" to `./mcp-registry-auth`:
    # v=MCPv1; k=ecdsap384; p=${PUBLIC_KEY}
    ```

그런 다음 도메인의 `/.well-known/mcp-registry-auth`에 `mcp-registry-auth` 파일을 호스팅합니다. 파일을 호스팅한 뒤 `mcp-publisher login` 명령으로 로그인합니다.

=== "Ed25519"

    ```bash
    MY_DOMAIN="example.com"
    PRIVATE_KEY="$(openssl pkey -in key.pem -noout -text | grep -A3 "priv:" | tail -n +2 | tr -d ' :\n')"
    mcp-publisher login http --domain "${MY_DOMAIN}" --private-key "${PRIVATE_KEY}"
    ```

=== "ECDSA P-384"

    ```bash
    MY_DOMAIN="example.com"
    PRIVATE_KEY="$(openssl ec -in key.pem -noout -text | grep -A4 "priv:" | tail -n +2 | tr -d ' :\n')"
    mcp-publisher login http --algorithm ecdsap384 --domain "${MY_DOMAIN}" --private-key "${PRIVATE_KEY}"
    ```

=== "Google KMS"

    ```bash
    MY_DOMAIN="example.com"
    MY_PROJECT="myproject"
    MY_KEYRING="mykeyring"
    MY_KEY_NAME="mykey"

    mcp-publisher login http google-kms --domain="${MY_DOMAIN}" --resource="projects/${MY_PROJECT}/locations/global/keyRings/${MY_KEYRING}/cryptoKeys/${MY_KEY_NAME}/cryptoKeyVersions/1"
    ```

=== "Azure Key Vault"

    ```bash
    MY_DOMAIN="example.com"
    MY_KEY_VAULT="MyKeyVault"
    MY_KEY_NAME="MyKey"

    mcp-publisher login http azure-key-vault --domain="${MY_DOMAIN}" --vault "${MY_KEY_VAULT}" --key "${MY_KEY_NAME}"
    ```

### 실패한 HTTP 확인 문제 해결하기

`mcp-publisher login http`를 실행하면 레지스트리가 자체 인프라에서 확인 파일을 가져옵니다. 따라서 자신의 컴퓨터에서 `curl`이 성공한다고 해서 로그인이 된다는 보장은 없습니다. 레지스트리 자체가 엔드포인트에 도달할 수 있어야 합니다.

!!! warning "Warning"

    레지스트리가 엔드포인트를 사용할 수 없으면, 다른 모든 클라이언트에는 파일이 올바르게 제공되더라도 로그인이 `token exchange failed with status 401`로 실패합니다.

파일을 가져오는 요청은 다음 속성을 가진 일반 HTTPS 요청입니다.

| 속성 | 요구 사항 |
| --- | --- |
| 요청 | `GET https://<domain>/.well-known/mcp-registry-auth`, `Accept: text/plain`과 `User-Agent: mcp-registry/1.0`을 함께 전송 |
| 상태 | `200 OK`. 리디렉션을 따라가지 않으므로 `3xx`이면 확인이 실패합니다 |
| 본문 | 증명 레코드, 최대 4096바이트. 앞뒤 공백은 무시됩니다 |
| 타임아웃 | 전체 요청에 10초 |
| 출처 | 호스팅된 레지스트리는 Google Cloud에서 실행되므로, 요청별로 허용 목록에 넣을 수 있는 고정 주소가 아니라 Google Cloud 주소에서 요청이 도착합니다 |

요청이 가정용 네트워크의 브라우저가 아니라 클라우드 인프라에서 발생하므로, 실패의 일반적인 원인은 요청을 차단하는 에지 규칙입니다.

- 브라우저가 아닌 클라이언트에 챌린지를 보내거나 차단하는 WAF, 봇 관리, "under attack" 규칙
- Google Cloud 주소 범위를 제외하는 지역 차단이나 IP 허용 목록
- 도달할 수 없는 주소를 가리키는 `AAAA`(IPv6) 레코드. 브라우저에서 IPv4가 동작하더라도 도메인의 공개 주소 중 어느 것에도 도달할 수 없으면 확인이 실패합니다
- 다른 호스트나 경로로의 `301`/`302` 리디렉션. 레지스트리는 이를 따라가지 않습니다
- `/.well-known/mcp-registry-auth`가 증명 레코드 대신 HTML 오류 페이지를 `200 OK`로 응답하는 경우

레지스트리가 보는 것을 확인하려면 레지스트리와 같은 방식으로 파일을 요청합니다. 가능하면 자신의 네트워크가 아닌 다른 네트워크에서 요청하는 것이 좋습니다.

```bash
curl -sS -o - -w '\n%{http_code}\n' \
  -H 'Accept: text/plain' \
  -A 'mcp-registry/1.0' \
  https://example.com/.well-known/mcp-registry-auth
```

응답 본문은 반드시 로그인 명령이 출력한 증명 레코드(`v=MCPv1; k=...; p=...`)여야 합니다. 레지스트리가 엔드포인트를 사용할 수 없으면 로그인 오류에 `dial tcp <ip>:443: i/o timeout`, `HTTP 403: failed to fetch key from ...`, `HTTP 301: failed to fetch key from ...`처럼 레지스트리가 파일을 가져오는 데 실패한 이유가 표시됩니다. `/.well-known/mcp-registry-auth`에 대해 일반 HTTPS 클라이언트의 접근을 허용하고, 리디렉션 없이 해당 경로를 제공한 다음 다시 시도합니다.

루프백, 사설, 링크 로컬, 통신사급 NAT 범위로 확인되는 주소는 설계상 거부되므로, 엔드포인트는 공개 주소에서 도달할 수 있어야 합니다.

## DNS 및 HTTP 인증 문제 해결하기

`mcp-publisher login dns`나 `login http`가 실패하면 키를 바꾸거나 다시 시도하기 전에 게시된 증명 레코드를 확인합니다. 가져오기 실패와 서명 불일치는 원인이 다르므로 레지스트리가 반환한 자세한 오류를 읽어 보세요.

### "Expected proof record"와 실제 게시된 내용 비교하기

로그인을 호출할 때마다 `Expected proof record:` 줄이 출력됩니다. 예를 들면 다음과 같습니다.

```text title="Output"
Expected proof record:
v=MCPv1; k=ed25519; p=CmELkdW27Q+pySZRD1ezkXAG/SbeDhGWAjtuKKMKixg=
```

게시된 MCPv1 레코드의 알고리즘(`k=`)과 공개 키(`p=`)가 현재 로그인 명령의 출력과 일치하는지 확인합니다. 키를 교체한 뒤에는 새로 도출한 공개 키와 비교할 수 있도록 로그인 명령을 다시 실행합니다. HTTP 확인에서는 앞뒤 공백과 끝의 줄바꿈이 제거되므로, 이런 문자가 있다는 것만으로는 서명 불일치가 발생하지 않습니다. 공개 키 데이터 자체를 편집하거나 줄바꿈하지 마세요.

서명이 일치하지 않으면 레지스트리의 오류에 시도한 게시 키들의 지문이 포함됩니다. 이를 게시하려던 키와 비교하면 오래된 레코드가 있는지, 비공개 키와 게시된 공개 키가 일치하지 않는지 알아내는 데 도움이 됩니다.

### DNS: 로그인하기 전에 TXT 레코드 확인하기

MCPv1 TXT 레코드가 `_mcp-auth.<domain>` 같은 셀렉터가 아니라 `--domain`에 전달한 정확한 도메인에 게시되어 있는지 확인합니다.

```bash
dig TXT example.com +short
# Expect a record like:
# "v=MCPv1; k=ed25519; p=CmELkdW27Q+pySZRD1ezkXAG/SbeDhGWAjtuKKMKixg="
```

MCPv1 레코드가 나타나지 않으면 DNS 제공업체의 레코드 이름과 값을 확인하고, 수정한 뒤에는 DNS 전파와 캐시된 응답을 고려해 기다립니다. `dig TXT _mcp-auth.example.com +short`는 증명 레코드를 반환하지만 `dig TXT example.com +short`는 반환하지 않는다면, 레코드가 잘못된 이름에 게시된 것입니다(위의 정점 관련 경고 참고).

레지스트리가 알려진 잘못된 셀렉터(`_mcp-auth.<domain>` 또는 `_mcp-registry.<domain>`)에서 올바른 형식의 MCPv1 레코드를 찾았지만 요청된 도메인에서는 찾지 못하면, 잘못 배치된 레코드를 알려 주는 구체적인 오류를 반환합니다.

레지스트리는 게시된 유효한 MCP 키를 모두 시도하므로, 다른 TXT 레코드에 있는 다른 키가 올바른 키보다 우선하지 않습니다. 로그인 명령이 사용하는 비공개 키에 대응하는 공개 키가 하나 이상의 레코드에 있는지 확인합니다. 더 이상 필요하지 않은 폐기된 MCP 인증 레코드는 제거하되, 아직 사용 중인 키와 다른 서비스의 TXT 레코드는 유지합니다.

### HTTP: 로그인하기 전에 well-known 엔드포인트 확인하기

정확한 요청, 타임아웃, 응답 크기 제한, 리디렉션 정책, 네트워크 요구 사항은 [실패한 HTTP 확인 문제 해결하기](#troubleshooting-failed-http-verification)를 따릅니다. 자신의 컴퓨터에서 요청이 성공했다고 해서 레지스트리가 엔드포인트에 도달할 수 있다는 것이 입증되지는 않습니다.

### 알고리즘이 키와 일치하는지 확인하기

`--algorithm` 플래그(기본값 `ed25519`)는 반드시 게시된 증명 레코드의 `k=` 필드에 선언된 알고리즘과 일치해야 합니다. `ecdsap384` 증명 레코드에 대해 Ed25519로 타임스탬프에 서명하면(또는 그 반대이면) 확인이 실패합니다. 게시된 것과 다른 알고리즘으로 키 쌍을 다시 생성했다면, 다시 시도하기 전에 TXT 레코드나 `mcp-registry-auth` 파일을 업데이트합니다.
