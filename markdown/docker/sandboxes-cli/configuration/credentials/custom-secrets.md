<!-- 원문: https://docs.docker.com/sandboxes-cli/configuration/credentials/custom-secrets/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 사용자 지정 시크릿 구성하기

어떤 호스트와 헤더가 토큰을 받을지 지정해야 할 때 사용자 지정 시크릿을 사용합니다. 키트가 이미 선언한 서비스에는 [서비스 시크릿을 저장](index.md#store-a-secret)하세요.

## 사용자 지정 시크릿 설정하기

!!! note "Note"

    `set-custom` 명령은 실험적 기능입니다.

시크릿을 받을 호스트를 지정합니다. 클라이언트가 환경 변수에서 자격 증명을 읽는다면 `--env`를 사용합니다. 예를 들어 로컬 샌드박스에 `api.example.com` 접근 권한을 부여하려면 다음을 실행합니다.

```console
$ sbx secret set-custom --host api.example.com --env API_KEY
```

프롬프트에 값을 입력합니다. CLI가 자리표시자를 반환하고 샌드박스는 `API_KEY`에서 그 자리표시자를 받습니다. 스크립트에서 값을 제공하려면 `--value-stdin`을 사용하여 명령에 파이프로 전달합니다.

```console
$ printf '%s' "$API_KEY" | sbx secret set-custom --host api.example.com --env API_KEY --value-stdin
```

명령마다 값 소스를 하나만 사용하세요. CLI는 `--value-stdin`을 `--value`나 `--token`, 또는 로컬 동적 소스와 함께 사용하는 것을 거부합니다. 시크릿을 명령줄 인수로 전달하면 셸 기록이나 프로세스 목록에 노출될 수 있습니다.

클라우드 샌드박스의 시크릿을 구성하려면 같은 명령에 `--cloud`를 사용합니다.

```console
$ sbx --cloud secret set-custom --host api.example.com --env API_KEY
```

클라우드 CLI는 `api-example-com`처럼 첫 번째 호스트에서 시크릿 이름을 만듭니다. 다른 이름을 선택하려면 `--name`을 사용합니다. 사용자 지정 시크릿 이름은 기본 제공 서비스 이름과 같을 수 없습니다.

시크릿을 샌드박스 하나로 제한하려면 `--sandbox NAME`을 추가합니다. 클라우드 샌드박스에서는 샌드박스를 만들기 전에 범위가 지정된 시크릿을 설정합니다. 로컬 사용자 지정 시크릿 값은 동적 소스의 값을 포함하여 8자 이상이어야 합니다. 더 짧은 값은 사용하기 전에 교체하세요.

## 요청 헤더 선택하기

서비스가 특정 헤더를 요구하면 `--header`를 사용합니다. 예를 들어 위의 두 명령 중 하나에 `--header X-Api-Key`를 추가합니다. 프록시가 헤더를 사용하는 방식은 샌드박스가 실행되는 위치에 따라 다릅니다.

| 헤더 동작 | 로컬 샌드박스 | 클라우드 샌드박스 |
| --- | --- | --- |
| 주입을 유발하는 조건 | 클라이언트가 일치하는 호스트로 보내는 대상 요청에서 구성된 헤더에 자리표시자를 넣어 보냅니다. 프록시가 그 헤더의 자리표시자를 바꿉니다. | 대상 호스트가 일치합니다. 요청에 자리표시자가 없어도 프록시가 구성된 헤더를 설정합니다. |
| `--header`를 생략할 때의 기본값 | 명시적인 헤더 바인딩이 없는 시크릿은 [기본 헤더 목록](../settings.md#secretcustomdefaultheaders)을 사용합니다. | 프록시가 `Authorization: Bearer <secret>`을 설정합니다. |
| 명시적 헤더 | 시크릿을 여러 헤더에 바인딩하려면 `--header`를 반복합니다. 프록시는 바인딩된 요청 헤더에서만 자리표시자를 치환합니다. | 헤더를 하나 지정합니다. 기본값은 시크릿 원본 값입니다. 값 형식을 설정하려면 `%s`가 하나 들어 있는 `--format`을 사용합니다(예: `--header Authorization --format 'Bearer %s'`). |

자격 증명 주입 대상인 로컬 요청에서 대상 호스트의 자리표시자가 시크릿이 바인딩되지 않은 헤더에만 있으면 프록시는 `403 Forbidden`을 반환합니다. 응답에는 자리표시자와 헤더 이름, 요청을 수정하는 방법이 나와 있습니다. 프록시가 바인딩된 헤더의 자리표시자를 치환한 경우, 다른 헤더에 있는 사본은 바꾸지 않고 전달합니다.

`sbx secret ls`가 헤더 바인딩이 없는 시크릿에 대해 경고하면 기본 헤더 중 하나를 사용하거나 서비스가 읽는 헤더를 바인딩하세요.

시크릿의 헤더 바인딩을 변경하려면 호스트에서 `sbx secret ls`로 자리표시자를 찾습니다. 그 자리표시자와 함께, 시크릿이 사용할 헤더마다 `--header` 플래그를 지정하여 `sbx secret set-custom`을 실행합니다. 예를 들어 이미 `Authorization`을 사용하는 `my-sandbox`의 시크릿에 `X-Custom-Key`를 추가합니다.

```console
$ sbx secret set-custom --sandbox my-sandbox --placeholder <PLACEHOLDER> \
    --header Authorization --header X-Custom-Key
```

시크릿의 원래 범위를 사용하세요. 해당 샌드박스 이름과 함께 `--sandbox`를 전달하고, 전역 시크릿이면 플래그를 생략합니다. 이렇게 하면 헤더 목록이 업데이트되고 원래 값이나 동적 소스, 호스트, 환경 변수, 자리표시자는 유지됩니다. `--header` 없이 시크릿을 다시 설정하면 기존 헤더 바인딩이 보존됩니다. 기본값을 사용하는 모든 시크릿의 헤더를 변경하려면 기본 헤더 설정을 업데이트하세요.

헤더 이름은 대소문자를 구분하지 않습니다. CLI는 잘못된 이름과 `Host`, `Content-Length`처럼 프록시가 제어하는 헤더를 거부합니다.

## 여러 호스트를 대상으로 지정하기

대상마다 `--host`를 반복합니다. 두 환경 모두에서 작동합니다.

```console
$ sbx secret set-custom --host api.example.com --host uploads.example.com --env API_KEY
```

클라우드 샌드박스에서는 스킴, 포트, 경로 없이 정확한 DNS 이름을 사용합니다. 로컬 샌드박스는 IP 주소와 [호스트 이름 패턴](../../../ai-governance/reference/network-rules.md#hostname-patterns)도 지원합니다. 예를 들어 `*.example.com`은 `api.example.com`과 일치하고, `**.example.com`은 `v2.api.example.com`과도 일치합니다.

## 사용자 지정 시크릿 나열하기

로컬 저장소는 `sbx secret ls`, 클라우드 저장소는 `sbx --cloud secret ls`를 실행합니다. 두 목록 모두 사용자 지정 시크릿을 포함합니다. 클라우드 표에서는 **TYPE** 열에서 `custom`을 찾으세요. 특정 샌드박스로 범위가 지정된 시크릿을 나열하려면 두 명령 중 하나에 `--sandbox NAME`을 사용합니다.

예시의 클라우드 시크릿을 이름으로 찾으려면 다음과 같이 합니다.

```console
$ sbx --cloud secret ls --service api-example-com
```

로컬 시크릿은 호스트, 환경 변수, 자리표시자로도 필터링할 수 있습니다. 이 필터는 로컬 목록에만 적용됩니다.

```console
$ sbx secret ls --host api.example.com
$ sbx secret ls --env-name API_KEY
$ sbx secret ls --placeholder <PLACEHOLDER>
```

로컬 목록에는 명시적인 헤더 바인딩이 표시되며, 기본 헤더 설정을 사용하는 시크릿에는 `(default)`가 표시됩니다.

## 사용자 지정 시크릿 제거하기

로컬 목록의 자리표시자나 클라우드 목록의 이름을 사용합니다.

```console
$ sbx secret rm --placeholder <PLACEHOLDER>
$ sbx --cloud secret rm api-example-com
```

`sbx --cloud secret rm --host api.example.com`으로 호스트를 지정해 클라우드 시크릿을 제거할 수도 있습니다. 해당 범위에서 여러 시크릿이 그 호스트와 일치하면 이름으로 시크릿을 제거하세요.

## 호스트 도구에서 시크릿 가져오기

로컬 샌드박스에서는 [동적 시크릿 소스](secret-sources.md#use-a-dynamic-secret-source)를 사용합니다. 볼트 참조에는 `--ref`를, 호스트 명령에는 `--command`를 전달합니다.

```console
$ sbx secret set-custom \
    --host api.example.com \
    --env API_KEY \
    --ref 'op://Work/Example/credential'
```

동적 사용자 지정 시크릿은 기본적으로 필요할 때마다 확인됩니다. 확인된 값을 캐시하려면 기간과 함께 `--refresh`를 전달합니다. 검증 및 오류 출력 플래그는 서비스 시크릿에서와 똑같이 작동합니다. `--ref`와 `--command`는 `--value`나 `--token`과 조합할 수 없습니다.

## GitHub Packages에서 npm 패키지 설치하기

기본 제공 `github` 서비스는 `npm.pkg.github.com`에 대한 요청에 자격 증명을 주입하지 않습니다. GitHub Packages에서 비공개 npm 패키지를 설치하려면 해당 호스트에 대한 사용자 지정 시크릿을 추가하세요.

호스트에서 패키지를 읽을 수 있는 토큰으로 GitHub CLI를 인증합니다. GitHub 문서에서는 이 용도로 최소 `read:packages` 범위를 가진 개인 액세스 토큰(classic)을 안내합니다. [GitHub Packages에 인증하기](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-npm-registry#authenticating-to-github-packages)를 참고하세요. 그런 다음 `my-sandbox`를 샌드박스 이름으로 바꿔 토큰 소스를 등록합니다.

```console
$ sbx secret set-custom \
    --sandbox my-sandbox \
    --host npm.pkg.github.com \
    --env NODE_AUTH_TOKEN \
    --command 'gh auth token'
```

이 명령은 생성된 자리표시자를 출력합니다. 기존 샌드박스에서는 `NODE_AUTH_TOKEN`을 해당 자리표시자로 설정합니다. 에이전트 세션에는 `sbx run -e`를, 이후 세션에는 `/etc/sandbox-persistent.sh`를 사용합니다. [환경 변수 설정하기](../../usage.md#set-environment-variables)를 참고하세요. 실제 GitHub 토큰이 아니라 자리표시자를 사용하세요.

샌드박스 안에서 프로젝트의 `.npmrc`에 다음 항목을 추가하고 `@my-org`를 패키지의 스코프로 바꿉니다. npm이 환경 변수를 읽도록 `${NODE_AUTH_TOKEN}`은 문자 그대로 두세요.

```ini
@my-org:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
```

샌드박스 안에서 패키지를 설치합니다.

```console
$ npm install @my-org/my-package
```

`@my-org/my-package`를 패키지 이름으로 바꾸세요. npm이 자리표시자를 `npm.pkg.github.com`으로 보내면, 프록시가 이를 호스트의 `gh auth token`으로 가져온 토큰으로 바꿉니다.

## 로컬 프록시가 응답의 시크릿을 처리하는 방식

서비스가 요청 헤더를 그대로 되풀이하는 오류 메시지처럼 응답에 시크릿을 포함할 수 있습니다. 로컬 프록시는 요청에 사용자 지정 시크릿을 삽입한 경우, 응답을 샌드박스에 반환하기 전에 응답 헤더와 본문을 확인하고 일치하는 시크릿 값을 마스킹합니다. 원래 값과 JSON 이스케이프, 퍼센트 인코딩, base64 형태를 인식합니다.

이 필터링은 시크릿이 계속 숨겨진다고 보장할 수 없습니다. WebSocket 메시지는 검사하지 않으며, 시크릿을 여러 필드로 나누는 것처럼 서비스가 시크릿을 변형할 수 있는 모든 방식을 인식하지는 못합니다. 필터링은 프록시가 요청에 사용자 지정 시크릿을 삽입한 경우에만 적용됩니다.

시크릿을 마스킹하면 응답 형식이 바뀌어 클라이언트가 읽지 못할 수 있습니다.

이러한 요청에서 프록시는 부분 응답(`206`)이나 지원되지 않는 콘텐츠 인코딩을 사용하는 응답을 전달하는 대신 `502 Bad Gateway`를 반환합니다.

자격 증명 승인이 키트가 선언한 경로의 인증을 차단하면 프록시는 `Authorization`, `x-api-key` 같은 인증 헤더를 제거합니다. 이때 해당 헤더에 넣은 사용자 지정 시크릿도 제거됩니다. 다른 헤더의 사용자 지정 시크릿은 영향을 받지 않습니다. [자격 증명 바인딩](kit-approval.md)을 참고하세요.
