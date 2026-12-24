<!-- 원문: https://modelcontextprotocol.io/registry/github-actions | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# GitHub Actions로 게시를 자동화하는 방법

!!! note "Note"

    MCP 레지스트리는 현재 프리뷰 단계입니다. 정식 출시 전에 호환성이 깨지는 변경이나 데이터 초기화가 있을 수 있습니다. 문제가 발생하면 [GitHub](https://github.com/modelcontextprotocol/registry/issues)에 신고해 주세요.

## 1단계: 워크플로 파일 만들기

서버 프로젝트 디렉터리에 `.github/workflows/publish-mcp.yml` 파일을 만듭니다. 다음은 npm 기반 로컬 서버의 예시이지만, MCP 레지스트리 게시 단계는 모든 패키지 유형에서 같습니다.

예시에서는 `mcp-publisher`를 특정 릴리스로 고정하고, 압축을 풀기 전에 Sigstore 번들을 검증합니다. 업그레이드할 때는 `MCP_PUBLISHER_VERSION`을 의도한 릴리스 태그로 신중하게 업데이트하세요. 내용이 바뀔 수 있는 `releases/latest` URL로 되돌리지 마세요.

=== "OIDC authentication (recommended)"

    ```yaml
    name: Publish to MCP Registry

    on:
      push:
        tags: ["v*"] # Triggers on version tags like v1.0.0

    jobs:
      publish:
        runs-on: ubuntu-latest
        permissions:
          id-token: write # Required for OIDC authentication
          contents: read
        env:
          MCP_PUBLISHER_VERSION: v1.8.1

        steps:
          - name: Checkout code
            uses: actions/checkout@v5

          ### Publish underlying npm package:

          - name: Set up Node.js
            uses: actions/setup-node@v5
            with:
              node-version: "lts/*"

          - name: Install dependencies
            run: npm ci

          - name: Run tests
            run: npm run test --if-present

          - name: Build package
            run: npm run build --if-present

          - name: Publish package to npm
            run: npm publish
            env:
              NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}

          ### Publish MCP server:

          - name: Install cosign
            uses: sigstore/cosign-installer@6f9f17788090df1f26f669e9d70d6ae9567deba6 # v4.1.2

          - name: Download and verify mcp-publisher
            run: |
              set -euo pipefail
              os="$(uname -s | tr '[:upper:]' '[:lower:]')"
              arch="$(uname -m | sed 's/x86_64/amd64/;s/aarch64/arm64/')"
              archive="mcp-publisher_${os}_${arch}.tar.gz"
              base_url="https://github.com/modelcontextprotocol/registry/releases/download/${MCP_PUBLISHER_VERSION}"

              curl --fail --location --silent --show-error --output "$archive" "$base_url/$archive"
              curl --fail --location --silent --show-error --output "$archive.sigstore.json" "$base_url/$archive.sigstore.json"
              cosign verify-blob \
                --bundle "$archive.sigstore.json" \
                --certificate-identity "https://github.com/modelcontextprotocol/registry/.github/workflows/release.yml@refs/tags/${MCP_PUBLISHER_VERSION}" \
                --certificate-oidc-issuer "https://token.actions.githubusercontent.com" \
                "$archive"
              tar xzf "$archive" mcp-publisher
              rm -f "$archive" "$archive.sigstore.json"

          - name: Authenticate to MCP Registry
            run: ./mcp-publisher login github-oidc

          # Optional:
          # - name: Set version in server.json
          #   run: |
          #     VERSION=${GITHUB_REF#refs/tags/v}
          #     jq --arg v "$VERSION" '.version = $v' server.json > server.tmp && mv server.tmp server.json

          - name: Publish server to MCP Registry
            run: ./mcp-publisher publish
    ```

=== "PAT authentication"

    ```yaml
    name: Publish to MCP Registry

    on:
      push:
        tags: ["v*"] # Triggers on version tags like v1.0.0

    jobs:
      publish:
        runs-on: ubuntu-latest
        # Source MCP_GITHUB_TOKEN from a protected Environment, not a plain repo
        # secret, and restrict that environment to your default branch / release
        # tags. See "Securing your registry token in CI" below for why this matters.
        environment: mcp-registry-publish
        permissions:
          contents: read
        env:
          MCP_PUBLISHER_VERSION: v1.8.1

        steps:
          - name: Checkout code
            uses: actions/checkout@v5

          ### Publish underlying npm package:

          - name: Set up Node.js
            uses: actions/setup-node@v5
            with:
              node-version: "lts/*"

          - name: Install dependencies
            run: npm ci

          - name: Run tests
            run: npm run test --if-present

          - name: Build package
            run: npm run build --if-present

          - name: Publish package to npm
            run: npm publish
            env:
              NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}

          ### Publish MCP server:

          - name: Install cosign
            uses: sigstore/cosign-installer@6f9f17788090df1f26f669e9d70d6ae9567deba6 # v4.1.2

          - name: Download and verify mcp-publisher
            run: |
              set -euo pipefail
              os="$(uname -s | tr '[:upper:]' '[:lower:]')"
              arch="$(uname -m | sed 's/x86_64/amd64/;s/aarch64/arm64/')"
              archive="mcp-publisher_${os}_${arch}.tar.gz"
              base_url="https://github.com/modelcontextprotocol/registry/releases/download/${MCP_PUBLISHER_VERSION}"

              curl --fail --location --silent --show-error --output "$archive" "$base_url/$archive"
              curl --fail --location --silent --show-error --output "$archive.sigstore.json" "$base_url/$archive.sigstore.json"
              cosign verify-blob \
                --bundle "$archive.sigstore.json" \
                --certificate-identity "https://github.com/modelcontextprotocol/registry/.github/workflows/release.yml@refs/tags/${MCP_PUBLISHER_VERSION}" \
                --certificate-oidc-issuer "https://token.actions.githubusercontent.com" \
                "$archive"
              tar xzf "$archive" mcp-publisher
              rm -f "$archive" "$archive.sigstore.json"

          - name: Authenticate to MCP Registry
            run: ./mcp-publisher login github --token ${{ secrets.MCP_GITHUB_TOKEN }}

          # Optional:
          # - name: Set version in server.json
          #   run: |
          #     VERSION=${GITHUB_REF#refs/tags/v}
          #     jq --arg v "$VERSION" '.version = $v' server.json > server.tmp && mv server.tmp server.json

          - name: Publish server to MCP Registry
            run: ./mcp-publisher publish
    ```

=== "DNS authentication"

    ```yaml
    name: Publish to MCP Registry

    on:
      push:
        tags: ["v*"] # Triggers on version tags like v1.0.0

    jobs:
      publish:
        runs-on: ubuntu-latest
        permissions:
          contents: read
        env:
          MCP_PUBLISHER_VERSION: v1.8.1

        steps:
          - name: Checkout code
            uses: actions/checkout@v5

          ### Publish underlying npm package:

          - name: Set up Node.js
            uses: actions/setup-node@v5
            with:
              node-version: "lts/*"

          - name: Install dependencies
            run: npm ci

          - name: Run tests
            run: npm run test --if-present

          - name: Build package
            run: npm run build --if-present

          - name: Publish package to npm
            run: npm publish
            env:
              NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}

          ### Publish MCP server:

          - name: Install cosign
            uses: sigstore/cosign-installer@6f9f17788090df1f26f669e9d70d6ae9567deba6 # v4.1.2

          - name: Download and verify mcp-publisher
            run: |
              set -euo pipefail
              os="$(uname -s | tr '[:upper:]' '[:lower:]')"
              arch="$(uname -m | sed 's/x86_64/amd64/;s/aarch64/arm64/')"
              archive="mcp-publisher_${os}_${arch}.tar.gz"
              base_url="https://github.com/modelcontextprotocol/registry/releases/download/${MCP_PUBLISHER_VERSION}"

              curl --fail --location --silent --show-error --output "$archive" "$base_url/$archive"
              curl --fail --location --silent --show-error --output "$archive.sigstore.json" "$base_url/$archive.sigstore.json"
              cosign verify-blob \
                --bundle "$archive.sigstore.json" \
                --certificate-identity "https://github.com/modelcontextprotocol/registry/.github/workflows/release.yml@refs/tags/${MCP_PUBLISHER_VERSION}" \
                --certificate-oidc-issuer "https://token.actions.githubusercontent.com" \
                "$archive"
              tar xzf "$archive" mcp-publisher
              rm -f "$archive" "$archive.sigstore.json"

          # !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
          # TODO: Replace `example.com` with your domain name
          # !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
          - name: Authenticate to MCP Registry
            run: ./mcp-publisher login dns --domain example.com --private-key ${{ secrets.MCP_PRIVATE_KEY }}

          # Optional:
          # - name: Set version in server.json
          #   run: |
          #     VERSION=${GITHUB_REF#refs/tags/v}
          #     jq --arg v "$VERSION" '.version = $v' server.json > server.tmp && mv server.tmp server.json

          - name: Publish server to MCP Registry
            run: ./mcp-publisher publish
    ```

## 2단계: 시크릿 추가하기

선택한 인증 방법에 따라 시크릿을 추가해야 할 수 있습니다.

- **GitHub OIDC 인증**: 전용 시크릿이 필요하지 않습니다.
- **GitHub PAT 인증**: GitHub 개인 액세스 토큰을 담은 `MCP_GITHUB_TOKEN` 시크릿을 추가합니다. 레지스트리는 조직 네임스페이스를 부여하기 전에 **Owner**인지 확인하기 위해 조직 역할만 읽으면 되므로, 이에 필요한 최소 권한만 부여하고 저장소 스코프는 부여하지 **않습니다**(레지스트리는 코드를 읽거나 쓰지 않습니다).
    - **Classic PAT**: `read:org` 스코프입니다(`read:user`는 필요하지 *않습니다*. 스코프가 없는 토큰으로도 인증하고 개인 네임스페이스에 게시할 수 있습니다).
    - **Fine-grained PAT**: **Organization permissions → Members → Read-only** 권한(`read:org`에 해당)입니다. 이 권한이 없으면 개인 네임스페이스만 받습니다. Fine-grained PAT의 범위는 하나의 리소스 소유자로 한정되므로, 게시하려는 조직을 대상으로 만듭니다.

    **조직** 토큰은 일반 저장소 시크릿이 아니라 `mcp-registry-publish` 환경의 **환경 시크릿**으로 저장합니다. 이것이 중요한 이유와 환경을 구성하는 방법은 아래 "CI에서 레지스트리 토큰 보호하기"를 참고하세요.

- **DNS 인증**: Ed25519 비공개 키를 담은 `MCP_PRIVATE_KEY` 시크릿을 추가합니다.

패키지 레지스트리용 시크릿도 추가해야 할 수 있습니다. 예를 들어 위 워크플로에는 npm 토큰을 담은 `NPM_TOKEN` 시크릿이 필요합니다.

저장소에 시크릿을 추가하는 방법은 [GitHub Actions에서 시크릿 사용하기](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets)를 참고하세요.

### CI에서 레지스트리 토큰 보호하기

어떤 토큰으로 인증하든 토큰을 가치가 높은 자격 증명으로 취급하세요. **조직** 네임스페이스에 인증하면, 그 결과로 받은 레지스트리 토큰은 이 저장소의 서버뿐 아니라 `io.github.<org>/*` 아래의 **모든** 서버를 게시하고 덮어쓸 수 있습니다. 따라서 위협 모델에서 따져야 할 질문은 *이 시크릿이 노출되는 작업에서 누가 코드를 실행시킬 수 있는가?*입니다. 기본적으로는 조직 Owner뿐 아니라 (브랜치나 태그 푸시를 통해) **저장소에 쓰기 권한이 있는 모든 사람**입니다. 그러므로 일반 저장소 시크릿은 쓰기 권한이 있는 모든 사람에게 게시 권한을 조용히 확대합니다.

GitHub는 이 틈을 막을 수 있는 도구를 제공합니다. 다음을 권장하며, 뒤로 갈수록 더 강력합니다.

1. **토큰을 저장소 시크릿이나 조직 시크릿이 아니라 [환경 시크릿](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments)으로 저장합니다.** 작업은 (위의 PAT 예시처럼) `environment:`를 선언한 경우에만 환경 시크릿을 읽을 수 있습니다. `environment:` 키만으로는 아무것도 보호되지 않는다는 점에 주의하세요. 환경이 아직 없으면 GitHub가 첫 실행 때 **보호 규칙 없이 환경을 자동으로 생성**하며, `environment:`를 선언한 작업도 일반 저장소 시크릿과 조직 시크릿을 여전히 받습니다. 보호는 `environment:` 키 자체가 아니라, 토큰을 *그 환경의 시크릿으로* 저장하고 환경을 구성하는 것(아래 2~3단계)에서 나옵니다.
2. [배포 브랜치 규칙](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments#deployment-branches-and-tags)으로 **그 환경을 기본 브랜치 및/또는 릴리스 태그로 제한**하고, [필수 풀 리퀘스트 리뷰](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches)로 그 브랜치를 보호합니다. 이제 리뷰를 거쳐 메인테이너가 승인한 코드만 토큰에 도달할 수 있습니다.
3. **(가장 강력함) 환경에 [필수 리뷰어](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments#required-reviewers)를 추가**해 게시할 때마다 사람의 명시적인 승인을 기다리게 합니다.

위와 관계없이 피해야 할 두 가지 함정이 있습니다.

- **PR 헤드 코드를 체크아웃하는 `pull_request_target` 워크플로에서는 절대로 게시하지 마세요.** 이 트리거는 기준 저장소 컨텍스트에서 시크릿을 가지고 실행되므로, 신뢰할 수 없는 포크 PR이 토큰을 유출할 수 있습니다. 환경 브랜치 규칙은 이 경우를 보호하지 **못합니다**(ref가 여전히 기준 브랜치입니다). 필수 리뷰어만 보호할 수 있습니다.
- **공개 저장소의 게시 작업에는 자체 호스팅 러너를 사용하지 마세요.** 포크 PR이 러너에 작업을 예약할 수 있습니다.

기본적으로 **포크에서 온** 풀 리퀘스트는 시크릿을 받지 못하고 브랜치를 푸시할 수 없으므로, 위와 같은 잘못된 구성이 없으면 외부 기여자는 토큰에 도달할 수 없습니다.

## 3단계: 태그를 지정하고 릴리스하기

버전 태그를 만들고 푸시해 워크플로를 트리거합니다.

```bash
git tag v1.0.0
git push origin v1.0.0
```

워크플로는 테스트를 실행하고, 패키지를 빌드하고, 패키지를 npm에 게시하고, 서버를 MCP 레지스트리에 게시합니다.

## 문제 해결

| 오류 메시지 | 조치 |
| --- | --- |
| "Authentication failed" | OIDC의 경우 `id-token: write` 권한이 설정되어 있는지 확인하거나 시크릿을 확인합니다. |
| "invalid audience" | `mcp-publisher` 바이너리가 현재 배포된 레지스트리에 비해 너무 오래되었습니다. `MCP_PUBLISHER_VERSION`을 호환되는 릴리스로 업데이트하고 워크플로를 다시 실행합니다. |
| "Package validation failed" | 패키지가 패키지 레지스트리(예: npm, PyPI)에 성공적으로 게시되었는지, 패키지에 [필요한 확인 정보](package-types.md)가 있는지 확인합니다. |
