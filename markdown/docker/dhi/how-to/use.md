<!-- 원문: https://docs.docker.com/dhi/how-to/use/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Hardened Image 사용하기

Docker Hardened Image(DHI)는 Docker Hub의 다른 이미지와 똑같이 사용할 수 있습니다. DHI는 익숙한 사용 패턴을 그대로 따릅니다. `docker pull`로 풀하고, Dockerfile에서 참조하고, `docker run`으로 컨테이너를 실행하세요.

주요 차이점은 DHI가 보안에 중점을 두고 공격 표면을 줄이기 위해 의도적으로 최소화되어 있다는 점입니다. 따라서 일부 변형에는 셸이나 패키지 관리자가 포함되지 않으며, 기본적으로 루트가 아닌 사용자로 실행될 수 있습니다.

!!! important "Important"

    DHI Community 이미지를 풀하려면 Docker Hardened Images 레지스트리(`dhi.io`)에 인증해야 합니다. 다음 중 하나를 사용하여 인증할 수 있습니다.

    - **Docker ID와 비밀번호:** Docker Hub 사용자 이름과 비밀번호를 사용합니다. Docker 계정이 없다면 무료로 [계정을 만드세요](../../accounts/individual/create-account.md).
    - **액세스 토큰:** 개인 계정에는 [개인용 액세스 토큰(PAT)](../../security/access-tokens/personal-access-tokens.md)을 사용하고, 조직에는 조직 네임스페이스를 사용자 이름으로 하여 [조직 액세스 토큰(OAT)](../../security/access-tokens/organization-access-tokens.md)을 사용합니다.
    - OIDC: GitHub Actions에서는 조직 네임스페이스를 사용자 이름으로 하여 [OIDC 연결](../../security/authentication/oidc-connections/create-manage.md)에서 Docker가 발급한 액세스 토큰을 사용합니다.

    `docker login dhi.io`를 실행하여 인증합니다.

## DHI를 도입할 때 고려할 사항

Docker Hardened Images는 보안을 강화하기 위해 의도적으로 최소화되어 있습니다. 기존 Dockerfile이나 프레임워크가 DHI를 사용하도록 업데이트하는 경우, 런타임 이미지에는 셸이나 패키지 관리자가 포함되지 않고, 기본적으로 루트가 아닌 사용자로 실행되며, 익숙한 이미지와 구성이 다를 수 있다는 점에 유의하세요.

마이그레이션 고려 사항의 포괄적인 체크리스트와 자세한 지침은 [Docker Hardened Images로 마이그레이션하기](../migration/index.md)를 참고하세요.

## DHI 풀, 실행, 참조하기

Docker Hardened Images는 구독에 따라 서로 다른 이미지 참조를 사용합니다.

| 구독 | 이미지 참조 | 인증 |
|---------------------|----------------------------|-----------------------|
| Community           | `dhi.io/<image>:<tag>`     | `docker login dhi.io` |
| Select 및 Enterprise | `<your-org>/<image>:<tag>` | `docker login`        |

Select 및 Enterprise 사용자가 규정 준수 변형과 사용자 지정 기능을 이용하려면 저장소를 Docker Hub 조직으로 [미러링](mirror.md)해야 합니다.

인증한 후에는 표준 Docker 명령과 Dockerfile에서 이미지 참조를 사용합니다. 예를 들면 다음과 같습니다.

```console
$ docker pull dhi.io/python:3.13
$ docker run --rm dhi.io/python:3.13 python -c "print('Hello from DHI')"
```

```dockerfile
FROM dhi.io/python:3.13
COPY . /app
CMD ["python", "/app/main.py"]
```

멀티 스테이지 빌드의 경우:

- 셸이나 패키지 관리자가 필요한 빌드 스테이지에는 `-dev` 태그를 사용합니다. [프레임워크 기반 애플리케이션에 dev 변형 사용하기](#use-dev-variants-for-framework-based-applications)를 참고하세요.
- 런타임 의존성이 최소인 컴파일된 실행 파일에는 `static` 이미지를 사용합니다. [컴파일된 실행 파일에 static 이미지 사용하기](#use-a-static-image-for-compiled-executables)를 참고하세요.

사용 가능한 변형을 검색하는 방법을 알아보려면 [이미지 검색 및 평가하기](search-evaluate.md)를 참고하세요.

## CI/CD 파이프라인에서 DHI 사용하기

Docker Hardened Images는 CI/CD 파이프라인에서 다른 이미지와 똑같이 동작합니다. Dockerfile에서 참조하거나, 파이프라인 단계의 일부로 풀하거나, 빌드와 테스트 중에 이를 기반으로 컨테이너를 실행할 수 있습니다.

GitHub Actions에서는 Docker 조직이 조직 액세스 토큰(OAT)을 저장하는 대신 OIDC 연결을 사용하여 수명이 짧은 Docker 액세스 토큰으로 인증할 수 있습니다. Docker Hub의 미러링된 이미지에 대해서는 `<your-organization-namespace>/<repository>`에 대한 풀 권한을 부여하세요. 유료 이미지 변형에 대한 접근은 여전히 조직의 DHI 구독에 따라 결정됩니다.

이미지 매니페스트와 비공개 증명을 읽는 예시는 [GitHub Actions에서 OIDC로 인증하기](#authenticate-with-oidc-in-github-actions)를 참고하세요.

일반적인 컨테이너 이미지와 달리 DHI에는 SBOM과 출처 증명 메타데이터 같은 서명된 [증명](../explore/security-concepts/attestations.md)도 포함되어 있습니다. 도구가 지원한다면 이를 파이프라인에 통합하여 공급망 보안, 정책 검사, 감사 요구 사항을 지원할 수 있습니다.

소프트웨어 공급망을 강화하려면 DHI에서 이미지를 빌드할 때 자체 증명을 추가하는 것을 고려하세요. 이를 통해 이미지가 어떻게 빌드되었는지 문서화하고, 무결성을 검증하고, Docker Scout 같은 도구를 사용하여 다운스트림에서 유효성 검사와 정책 적용을 할 수 있습니다.

빌드 과정에서 증명을 첨부하는 방법을 알아보려면 [Docker Build 증명](../../build/metadata/attestations/index.md)을 참고하세요.

### GitHub Actions에서 OIDC로 인증하기

[OIDC 연결](../../security/authentication/oidc-connections/create-manage.md)을 사용하면 수명이 짧은 Docker 액세스 토큰으로 DHI 이미지와 증명을 읽을 수 있습니다. Docker [조직 네임스페이스](../../accounts/organization/setup/index.md#names-versus-namespaces)를 사용자 이름으로, Docker가 발급한 액세스 토큰을 비밀번호로 사용하세요. GitHub ID 토큰은 이 액세스 토큰으로 교환됩니다. GitHub ID 토큰을 레지스트리 비밀번호로 사용하지 마세요.

연결의 [규칙 세트와 subject 클레임](../../security/authentication/oidc-connections/rulesets-claims.md)을 워크플로에 맞게 구성하세요. 저장소 접근 권한은 사용하는 레지스트리에 따라 다릅니다.

- `dhi.io`를 통해 제공되는 무료 이미지와 그 증명의 경우, 조직 네임스페이스와 Docker가 발급한 액세스 토큰으로 인증합니다.
- Docker Hub의 미러링되거나 사용자 지정된 이미지의 경우, `<your-organization-namespace>/<repository>`에 대한 풀 권한을 부여합니다.
- `registry.scout.docker.com`에서 직접 읽으려면 참조된 저장소에 대한 접근 권한이 필요하며, Scout 레지스트리 경로에 Docker 조직 네임스페이스를 사용합니다.

권한 경계에 대해서는 [DHI 및 Scout 호환성 예외](../../security/authentication/oidc-connections/rulesets-claims.md#dhi-and-scout-compatibility-exceptions)를 참고하세요.

저장소 권한 부여는 특정 저장소 하나, 네임스페이스의 모든 저장소(`namespace/*`) 또는 공개 Docker Hub 저장소(`*/*/public`, 풀 권한만 해당)에 적용할 수 있습니다. 공개 접근은 모든 네임스페이스에 적용됩니다. 각 읽기가 승인되는 시점에 저장소가 공개 상태여야 합니다. 이 권한은 비공개 저장소에 대한 접근 권한을 부여하지 않으며 DHI 구독, FIPS, 연장 수명 주기 지원 요구 사항을 없애지도 않습니다.

권한 부여는 누적됩니다. 푸시 권한에는 풀 권한이 포함됩니다. 특정 저장소에 대한 풀 권한 부여로는 그에 해당하는 네임스페이스 전체의 푸시 권한 부여를 제한할 수 없습니다. 저장소를 풀 전용 접근으로 제한하려면 해당하는 모든 푸시 권한 부여를 제거하세요. `dhi.io` 엔드포인트는 OIDC 자격 증명을 사용한 읽기 작업을 허용합니다. 푸시 권한 부여는 `registry.scout.docker.com`에 대한 지원되는 업로드도 승인하지만 삭제는 승인하지 않습니다.

규칙 세트 구성과 권한 부여 조합의 예시는 [규칙 세트 예시](../../security/authentication/oidc-connections/rulesets-claims.md#ruleset-examples)를 참고하세요.

저장소 권한 부여는 `registry.scout.docker.com`에서 이미지의 비공개 증명을 직접 읽는 것도 제어합니다. 유료 이미지 변형에 대한 접근은 조직의 DHI 구독에 따라서도 결정됩니다. 사용자 지정 정의를 관리하려면 [DHI 사용자 지정하기](customize.md)에 설명된 대상 저장소 권한이 필요합니다.

다음 워크플로는 `regctl`을 사용하여 미러링된 이미지 매니페스트를 읽고 증명을 나열합니다. 다음 GitHub Actions 저장소 변수를 설정하세요.

- `DOCKER_ORG`: Docker 조직 네임스페이스
- `DOCKER_OIDC_CONNECTION_ID`: OIDC 연결 ID
- `DHI_REPOSITORY`: `dhi-node` 같은 미러링된 저장소 이름
- `DHI_TAG`: `22` 같은 이미지 태그

연결에 `DOCKER_ORG/DHI_REPOSITORY`에 대한 풀 권한을 부여하고, 연결의 subject 클레임이 선택한 브랜치에서 이 워크플로의 `workflow_dispatch` 실행과 일치하는지 확인하세요. 교환 과정에서는 수명이 5분인 토큰을 요청합니다. 토큰이 만료되기 전에 레지스트리 작업을 실행하세요. 더 오래 걸리는 작업은 추가 레지스트리 작업을 하기 전에 새 토큰을 받아야 합니다.

```yaml
name: Read DHI attestations
on:
  workflow_dispatch:

permissions:
  contents: read
  id-token: write

jobs:
  verify:
    runs-on: ubuntu-latest
    env:
      DOCKER_ORG: ${{ vars.DOCKER_ORG }}
      DOCKER_OIDC_CONNECTION_ID: ${{ vars.DOCKER_OIDC_CONNECTION_ID }}
      DHI_REPOSITORY: ${{ vars.DHI_REPOSITORY }}
      DHI_TAG: ${{ vars.DHI_TAG }}
    steps:
      - name: Install regctl
        uses: regclient/actions/regctl-installer@v0.1.0
        with:
          release: v0.8.2
      - name: Exchange the GitHub identity token and sign in
        uses: actions/github-script@v8
        with:
          script: |
            const identityToken = await core.getIDToken('https://identity.docker.com');
            const response = await fetch('https://identity.docker.com/oauth/token', {
              method: 'POST',
              headers: {'Content-Type': 'application/x-www-form-urlencoded'},
              body: new URLSearchParams({
                grant_type: 'urn:ietf:params:oauth:grant-type:token-exchange',
                subject_token_type: 'urn:ietf:params:oauth:token-type:id_token',
                subject_token: identityToken,
                connection_id: process.env.DOCKER_OIDC_CONNECTION_ID,
                expires_in: '300'
              })
            });
            if (!response.ok) {
              throw new Error(`Docker token exchange failed: HTTP ${response.status}`);
            }
            const {access_token: token} = await response.json();
            if (typeof token !== 'string' || !token) {
              throw new Error('Docker token exchange returned no access token');
            }
            core.setSecret(token);
            for (const registry of ['docker.io', 'registry.scout.docker.com']) {
              await exec.getExecOutput('regctl', [
                'registry', 'login', registry,
                '--user', process.env.DOCKER_ORG, '--pass-stdin'
              ], {input: token, silent: true});
            }
      - name: Read the manifest and list attestations
        run: |
          regctl manifest get "docker.io/${DOCKER_ORG}/${DHI_REPOSITORY}:${DHI_TAG}"
          regctl artifact list "docker.io/${DOCKER_ORG}/${DHI_REPOSITORY}:${DHI_TAG}" \
            --external "registry.scout.docker.com/${DOCKER_ORG}/${DHI_REPOSITORY}" \
            --platform linux/amd64
      - name: Sign out
        if: always()
        run: |
          regctl registry logout docker.io
          regctl registry logout registry.scout.docker.com
```

`dhi.io`를 통해 제공되는 무료 이미지의 경우 `dhi.io`에 로그인하고 두 명령 모두에 `dhi.io/<image>:<tag>`를 사용하세요. 이미지와 증명을 모두 `dhi.io`에서 읽도록 `--external`을 생략하세요. 작업이 끝나면 `dhi.io`에서 로그아웃하세요.

### ORAS로 증명 찾기

[ORAS](https://oras.land/)를 사용하여 Docker Hardened Images에 첨부된 증명을 찾고 살펴볼 수 있습니다. 이는 CI/CD 파이프라인에서 공급망 보안 유효성 검사와 규정 준수 검사를 할 때 특히 유용합니다.

자동화된 워크플로에서는 [조직 액세스 토큰(OAT)](../../security/access-tokens/organization-access-tokens.md)을 사용하여 인증하세요. OAT는 개별 사용자가 아니라 조직이 소유하므로 CI/CD 파이프라인에 더 적합합니다.

ORAS로 증명을 찾으려면 다음과 같이 합니다.

1. **Read public repositories** 범위로 [조직 액세스 토큰을 생성](../../security/access-tokens/organization-access-tokens.md)합니다.

    다음 예시는 `dhi.io`의 DHI 커뮤니티 이미지에 대한 증명을 찾는 방법을 보여 줍니다. 조직으로 미러링된 이미지의 증명을 찾는 경우에는 **Read public repositories** 대신 미러링된 저장소에서 읽을 수 있는 범위로 OAT를 생성하세요.

2. 조직 네임스페이스를 사용자 이름으로, OAT를 비밀번호로 사용하여 `dhi.io`에 로그인합니다.

    !!! warning "Warning"

        다음 예시는 시연을 위해 명령줄에서 자격 증명을 직접 내보냅니다. 이렇게 하면 민감한 토큰이 셸 기록과 프로세스 목록에 노출됩니다. 프로덕션 환경에서는 권한이 제한된 파일에서 읽기, 런타임에 불러오는 환경 파일, 시크릿 관리 도구 같은 안전한 방법을 사용하세요.

    ```console
    $ oras login dhi.io -u <YOUR_ORGANIZATION_NAMESPACE>
    ```

    또는 CI/CD 파이프라인에서 비대화형으로 하려면 조직 네임스페이스와 토큰을 설정합니다.

    ```console
    $ export DOCKER_ORG="YOUR_ORGANIZATION_NAMESPACE"
    $ export OAT="YOUR_ORGANIZATION_ACCESS_TOKEN"
    $ echo $OAT | oras login dhi.io -u "$DOCKER_ORG" --password-stdin
    ```

3. DHI 이미지의 증명을 찾습니다.

    ```console
    $ oras discover dhi.io/node:24-dev --platform linux/amd64
    ```

    !!! note "Note"

        `--platform` 플래그는 필수입니다. 이 플래그가 없으면 `oras discover`는 다중 아키텍처 이미지 인덱스로 해석되어, 플랫폼별 증명의 전체 집합이 아니라 인덱스 수준의 서명만 반환합니다.

    성공적인 응답에는 SBOM, 출처 증명, 취약점 보고서, 변경 로그 메타데이터를 포함하여 이미지에 첨부된 증명이 나열됩니다.

## 컴파일된 실행 파일에 static 이미지 사용하기

Docker Hardened Images에는 극도로 최소화된 안전한 런타임에서 컴파일된 실행 파일을 실행하기 위해 특별히 설계된 `static` 이미지 저장소가 포함되어 있습니다. 강화되지 않은 `FROM scratch` 이미지와 달리 DHI `static` 이미지에는 증명과 `ca-certificates` 같은 필수 패키지가 포함되어 있습니다.

`-dev` 이미지나 다른 빌더 이미지를 사용하여 바이너리를 컴파일한 다음, 결과물을 `static` 이미지로 복사하세요.

```dockerfile
FROM dhi.io/golang:1.22-dev AS build
WORKDIR /app
COPY . .
RUN CGO_ENABLED=0 go build -o myapp

FROM dhi.io/static:20230311
COPY --from=build /app/myapp /myapp
ENTRYPOINT ["/myapp"]
```

더 많은 멀티 스테이지 빌드 패턴은 [Go 마이그레이션 예시](../migration/examples/go.md)를 참고하세요.

## 프레임워크 기반 애플리케이션에 dev 변형 사용하기

패키지 관리자나 빌드 도구가 필요한 프레임워크(Python, Node.js, Go 등)로 애플리케이션을 빌드하는 경우 개발 또는 빌드 스테이지에서 `-dev` 변형을 사용하세요. 이러한 변형에는 로컬 반복 작업과 CI 워크플로를 지원하는 셸, 컴파일러, 패키지 관리자 같은 필수 유틸리티가 포함되어 있습니다.

생산성을 극대화하려면 내부 개발 루프나 격리된 CI 스테이지에서 `-dev` 이미지를 사용하세요. 프로덕션용 아티팩트를 생성할 준비가 되면 더 작은 런타임 변형으로 전환하여 공격 표면과 이미지 크기를 줄이세요.

dev 변형을 사용하는 자세한 멀티 스테이지 Dockerfile 예시는 다음 마이그레이션 예시를 참고하세요.

- [Go](../migration/examples/go.md)
- [Python](../migration/examples/python.md)
- [Node.js](../migration/examples/node.md)

## Socket Firewall 변형으로 패키지 설치 모니터링하기

의존성을 설치하는 동안 공급망을 보호하려면 빌드 스테이지에서 표준 `-dev` 변형 대신 Socket Firewall 변형을 사용하세요. 이러한 변형에는 [Socket](https://socket.dev/)이 미리 설치되어 있어 패키지 관리자 활동을 모니터링하고 악성 패키지가 이미지에 도달하기 전에 차단합니다.

두 가지 등급을 사용할 수 있습니다. Socket Firewall Free에는 `-sfw-dev`를, Socket Firewall Enterprise에는 `-sfw-ent-dev`를 사용하세요(Socket의 API 키 필요). 어떤 빌드 스테이지 변형을 사용하든 런타임 스테이지는 동일합니다.

```dockerfile
FROM dhi.io/python:3.13-alpine3.23-sfw-dev AS build
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

FROM dhi.io/python:3.13-alpine3.23
COPY --from=build /app /app
CMD ["python", "app.py"]
```

Socket Firewall 변형에 대한 자세한 내용은 [사용 가능한 이미지 유형](../explore/available.md)을 참고하세요.

## 규정 준수 및 ELS 변형 사용하기

**구독:** Docker Hardened Images Select or Enterprise

DHI Select 또는 DHI Enterprise 구독이 있으면 다음과 같은 추가 이미지 변형에 접근할 수 있습니다.

- 규정 준수 변형: 규제 요구 사항을 위한 FIPS 지원 및 STIG 준비 이미지
- ELS(연장 수명 주기 지원) 변형(추가 기능 필요): 지원이 종료된 이미지 버전에 대한 보안 패치

이러한 변형에 접근하려면 저장소를 Docker Hub 조직으로 [미러링](mirror.md)하세요. ELS의 경우 미러링을 설정할 때 **Mirror end-of-life images**를 활성화하세요. 미러링한 후에는 규정 준수 또는 EOL 태그를 다른 이미지 태그와 똑같이 사용하면 됩니다.

## Kubernetes에서 사용하기

Docker Hardened Images를 Kubernetes에 배포하는 과정은 다른 컨테이너 이미지를 사용하는 것과 비슷하지만 한 가지 주요 차이점이 있습니다. DHI 레지스트리에 인증하도록 이미지 풀 시크릿을 구성해야 합니다. 이는 `dhi.io`에서 직접 풀하든, Docker Hub의 미러에서 풀하든, 자체 서드파티 레지스트리에서 풀하든 마찬가지입니다.

### 이미지 풀 시크릿 만들기

액세스 토큰이나 Docker Desktop 자격 증명을 사용하여 이미지 풀 시크릿을 만들 수 있습니다.

`--docker-server` 값은 다음과 같이 지정합니다.

- Docker Hardened Images에서 직접 풀하는 커뮤니티 이미지에는 `dhi.io`를 사용합니다
- Docker Hub의 미러링된 저장소에는 `docker.io`를 사용합니다
- 서드파티 레지스트리에는 해당 레지스트리의 호스트 이름을 사용합니다

#### 액세스 토큰 사용하기

[개인용 액세스 토큰(PAT)](../../security/access-tokens/personal-access-tokens.md) 또는 [조직 액세스 토큰(OAT)](../../security/access-tokens/organization-access-tokens.md)을 사용하여 시크릿을 만듭니다. 토큰에 저장소에 대한 읽기 전용 이상의 접근 권한이 있는지 확인하세요.

```console
$ kubectl create -n <kubernetes namespace> secret docker-registry <secret name> --docker-server=<registry server> \
        --docker-username=<registry user> --docker-password=<access token> \
        --docker-email=<registry email>
```

#### Docker Desktop 자격 증명 사용하기

Docker Desktop으로 이미 인증했다면 저장된 자격 증명을 사용하여 시크릿을 만들 수 있습니다. 이 방법은 Docker Desktop을 통해(`docker login <registry>` 사용) 인증한 레지스트리에서 작동합니다.

```console
$ NS=<namespace>
$ kubectl create -n ${NS} secret docker-registry dhi-pull-secret \
    --docker-server=<registry server> \
    --docker-username=<registry user> \
    --docker-password="$(echo https://<registry server> | docker-credential-desktop get | jq -r .Secret)" \
    --docker-email=<registry email>
```

이 방법은 Docker Desktop의 자격 증명 저장소에서 자격 증명을 추출하므로 로컬 개발을 위해 별도의 액세스 토큰을 만들 필요가 없습니다.

### 이미지 풀 시크릿 테스트하기

시크릿을 만든 후에는 `imagePullSecrets` 구성에서 시크릿을 참조하는 테스트 파드를 배포하여 제대로 작동하는지 확인합니다.

테스트 파드를 만듭니다.

```console
kubectl apply --wait -f - <<EOF
apiVersion: v1
kind: Pod
metadata:
  name: dhi-test
  namespace: <kubernetes namespace>
spec:
  containers:
  - name: test
    image: bash:5
    command: [ "sh", "-c", "echo 'Hello from DHI in Kubernetes!'" ]
  imagePullSecrets:
  - name: <secret name>
EOF
```

파드 상태를 확인하여 성공적으로 완료되었는지 확인합니다.

```console
$ kubectl get -n <kubernetes namespace> pods/dhi-test
```

테스트가 성공하면 `Completed` 상태가 표시됩니다.

```console
NAME       READY   STATUS      RESTARTS     AGE
dhi-test   0/1     Completed   ...          ...
```

대신 `ErrImagePull` 상태가 표시되면 시크릿 구성에 문제가 있는 것입니다.

```console
NAME       READY   STATUS         RESTARTS   AGE
dhi-test   0/1     ErrImagePull   0          ...
```

파드 출력이 예상 메시지와 일치하는지 확인합니다.

```console
$ kubectl logs -n <kubernetes namespace> pods/dhi-test
Hello from DHI in Kubernetes!
```

테스트 파드를 정리합니다.

```console
$ kubectl delete -n <kubernetes namespace> pods/dhi-test
```
