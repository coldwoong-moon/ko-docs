<!-- 원문: https://docs.docker.com/build/policies/intro/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 빌드 정책 소개

빌드 정책을 사용하면 Docker 빌드를 실행하기 전에 입력을 검증할 수 있습니다. 이 튜토리얼에서는 필요한 Rego 기초를 함께 배우면서 첫 번째 정책을 만드는 과정을 안내합니다.

## 배울 내용

이 튜토리얼을 마치면 다음을 이해하게 됩니다.

- 정책 파일을 만들고 구성하는 방법
- 기본 Rego 구문과 패턴
- URL, 체크섬, 이미지를 검증하는 정책을 작성하는 방법
- 빌드 중에 정책이 평가되는 방식

## 사전 요구 사항

- Buildx 버전 0.31 이상
- Dockerfile과 이미지 빌드에 대한 기본 지식

## 정책의 동작 방식

이미지를 빌드하면 Buildx는 Dockerfile이 참조하는 모든 입력을 해석합니다. `FROM` 명령어의 베이스 이미지, `ADD`나 `COPY` 또는 빌드 컨텍스트의 파일, Git 저장소가 여기에 해당합니다. 빌드를 실행하기 전에 Buildx는 이 입력을 정책에 따라 평가합니다. 정책을 위반하는 입력이 하나라도 있으면 명령어가 실행되기 전에 빌드가 실패합니다.

정책은 규칙과 제약 조건을 표현하기 위해 설계된 선언형 언어인 Rego로 작성합니다. 시작하기 위해 Rego를 알 필요는 없습니다. 이 튜토리얼에서 필요한 내용을 알려 줍니다.

## 첫 번째 정책 만들기

이 튜토리얼을 위한 새 디렉터리를 만들고 Dockerfile을 추가합니다.

```console
$ mkdir policy-tutorial
$ cd policy-tutorial
```

`ADD`로 파일을 내려받는 `Dockerfile`을 만듭니다.

```dockerfile
FROM scratch
ADD https://example.com/index.html /index.html
```

이제 정책 파일을 만듭니다. 정책은 `.rego` 확장자를 사용하며 Dockerfile과 함께 둡니다. `Dockerfile.rego`를 만듭니다.

```rego title="Dockerfile.rego"
package docker

default allow := false

allow if input.local
allow if {
  input.http.host == "example.com"
}

decision := {"allow": allow}
```

이 파일을 Dockerfile과 같은 디렉터리에 `Dockerfile.rego`로 저장합니다.

이 정책이 하는 일을 나누어 살펴보겠습니다.

- `package docker` - 모든 빌드 정책은 이 패키지 선언으로 시작해야 합니다
- `default allow := false` - 이 예는 기본 거부 규칙을 사용합니다. 입력이 `allow` 규칙과 일치하지 않으면 정책 검사가 실패합니다
- `allow if input.local` - 첫 번째 규칙은 모든 로컬 파일(빌드 컨텍스트)을 허용합니다
- `allow if { input.http.host == "example.com" }` - 두 번째 규칙은 `example.com`에서의 HTTP 다운로드를 허용합니다
- `decision := {"allow": allow}` - 최종 결정 객체는 입력을 허용할지 거부할지 Buildx에 알려 줍니다

이 정책의 의미는 "로컬 파일과 `example.com`에서의 HTTP 다운로드만 허용한다"입니다. Rego는 각 빌드 입력마다 모든 정책 규칙을 평가해 `decision` 변수의 반환값을 결정합니다. 평가는 병렬로, 필요할 때 이루어지며 정책 규칙의 순서는 의미가 없습니다.

### `input.local`에 대해

거의 모든 정책에서 `allow if input.local`을 볼 수 있습니다. 이 규칙은 빌드 컨텍스트(보통 `.` 디렉터리)와 무엇보다 Dockerfile 자체를 포함한 로컬 파일 접근을 허용합니다. 이 규칙이 없으면 Buildx가 Dockerfile을 읽지 못해 빌드를 시작할 수 없습니다.

빌드 컨텍스트의 파일을 전혀 참조하지 않는 빌드에도 `input.local`이 필요한 경우가 많습니다. Dockerfile이 로컬 파일이기 때문입니다. 정책은 빌드가 시작되기 전에 평가되므로, 로컬 접근을 거부하면 Dockerfile에 대한 접근도 거부하게 됩니다.

드물지만 더 엄격한 로컬 파일 정책이 필요할 수도 있습니다. 예를 들어 빌드 컨텍스트로 Git URL을 직접 사용하는 CI 빌드가 그렇습니다. 이런 경우 추적되지 않은 파일이나 변경 사항이 빌드에 들어오는 것을 막기 위해 로컬 소스를 거부할 수 있습니다.

## 자동 정책 로드

Buildx는 Dockerfile 이름과 일치하는 정책을 자동으로 로드합니다. `Dockerfile`로 빌드하면 Buildx는 같은 디렉터리에서 `Dockerfile.rego`를 찾습니다. `app.Dockerfile`이라는 파일이라면 `app.Dockerfile.rego`를 찾습니다.

이렇게 자동으로 로드되므로 대부분의 경우 명령줄 플래그가 필요하지 않습니다. 정책 파일을 만들고 빌드하면 됩니다.

정책 파일은 Dockerfile과 같은 디렉터리에 있어야 합니다. Buildx가 일치하는 정책을 찾지 못하면 정책 평가 없이 빌드가 진행됩니다(`--policy strict=true`를 사용하지 않는 한).

정책 로드를 더 세밀하게 제어하려면 [사용 가이드](usage.md)를 참고하세요.

## 정책으로 빌드 실행하기

정책 평가를 활성화해 이미지를 빌드합니다.

```console
$ docker build .
```

Dockerfile의 URL이 정책과 일치하므로 빌드가 성공합니다. 이제 Dockerfile의 URL을 다른 것으로 바꿔 보세요.

```dockerfile
FROM scratch
ADD https://api.github.com/users/octocat /user.json
```

다시 빌드합니다.

```console
$ docker build .
```

이번에는 정책 위반으로 빌드가 실패합니다. `api.github.com` 호스트 이름이 정책의 규칙과 일치하지 않으므로 Buildx가 빌드 단계를 실행하기 전에 거부합니다.

## 정책 실패 디버깅

정책 위반으로 빌드가 실패하면 `--progress=plain`을 사용해 정확히 무엇이 잘못되었는지 확인합니다.

```console
$ docker buildx build --progress=plain .
```

모든 정책 검사, 각 소스의 입력 데이터, 허용/거부 결정이 표시됩니다. 전체 디버깅 안내는 [디버깅](debugging.md)을 참고하세요.

## 유용한 오류 메시지 추가하기

정책이 입력을 거부하면 사용자에게 일반적인 오류 메시지가 표시됩니다. 빌드가 거부된 이유를 설명하는 사용자 지정 메시지를 제공할 수 있습니다.

```rego title="Dockerfile.rego"
package docker

default allow := false

allow if input.local
allow if {
  input.http.host == "example.com"
  input.http.schema == "https"
}

deny_msg contains msg if {
  not allow
  input.http
  msg := "only HTTPS downloads from example.com are allowed"
}

decision := {"allow": allow, "deny_msg": deny_msg}
```

이제 빌드가 거부되면 무엇이 잘못되었는지 설명하는 사용자 지정 메시지가 사용자에게 표시됩니다.

```console
$ docker buildx build .
Policy: only HTTPS downloads from example.com are allowed
ERROR: failed to build: ... source not allowed by policy
```

`deny_msg` 규칙은 `contains`를 사용해 집합에 메시지를 추가합니다. 서로 다른 실패 조건에 대해 여러 거부 메시지를 추가하면 사용자가 정확히 무엇을 바꿔야 하는지 이해하는 데 도움이 됩니다.

## Rego 규칙 이해하기

Rego 정책은 규칙으로 구성됩니다. 규칙은 언제 무엇이 허용되는지 정의합니다. 기본 패턴은 다음과 같습니다.

```rego
allow if {
    condition_one
    condition_two
    condition_three
}
```

규칙이 일치하려면 모든 조건이 참이어야 합니다. AND 연산으로 생각하세요. URL이 일치하고, 체크섬이 일치하고, 지정한 다른 조건도 모두 일치해야 합니다.

하나의 정책에 여러 `allow` 규칙을 둘 수 있습니다. 규칙 가운데 하나라도 일치하면 입력이 허용됩니다.

```rego
# Allow downloads from example.com
allow if {
    input.http.host == "example.com"
}

# Also allow downloads from api.github.com
allow if {
    input.http.host == "api.github.com"
}
```

이는 OR처럼 동작합니다. 입력은 첫 번째 규칙 또는 두 번째 규칙과 일치하면 됩니다.

## 입력 필드에 접근하기

`input` 객체를 통해 빌드 입력에 대한 정보에 접근할 수 있습니다. 구조는 입력 유형에 따라 다릅니다.

- `input.http` - `ADD https://...`로 내려받은 파일
- `input.image` - `FROM`이나 `COPY --from`의 컨테이너 이미지
- `input.git` - `ADD git://...`나 빌드 컨텍스트의 Git 저장소
- `input.local` - 로컬 파일 컨텍스트

사용 가능한 모든 입력 필드는 [입력 레퍼런스](inputs.md)를 참고하세요.

HTTP 다운로드의 경우 다음에 접근할 수 있습니다.

| 키                  | 설명                          | 예                               |
| ------------------- | ----------------------------- | -------------------------------- |
| `input.http.url`    | 전체 URL                      | `https://example.com/index.html` |
| `input.http.schema` | 프로토콜(HTTP/HTTPS)          | `https`                          |
| `input.http.host`   | 호스트 이름                   | `example.com`                    |
| `input.http.path`   | 매개변수를 포함한 URL 경로    | `/index.html`                    |

HTTPS를 요구하도록 정책을 업데이트합니다.

```rego
package docker

default allow := false

allow if {
    input.http.host == "example.com"
    input.http.schema == "https"
}

decision := {"allow": allow}
```

이제 정책은 호스트 이름이 `example.com`이고 프로토콜이 HTTPS일 것을 모두 요구합니다. (TLS가 없는) HTTP URL은 정책 검사에 실패합니다.

## 패턴 매칭과 문자열

Rego는 패턴 매칭을 위한 [내장 함수][built-in functions]를 제공합니다. URL 접두사를 매칭하려면 `startswith()`를 사용합니다.

[built-in functions]: <https://www.openpolicyagent.org/docs/policy-language#built-in-functions>

```rego
allow if {
    startswith(input.http.url, "https://example.com/")
}
```

이렇게 하면 `https://example.com/`으로 시작하는 모든 URL이 허용됩니다.

복잡한 패턴에는 `regex.match()`를 사용합니다.

```rego
allow if {
    regex.match(`^https://example\.com/.+\.json$`, input.http.url)
}
```

이는 다음 조건을 만족하는 URL과 일치합니다.

- `https://example.com/`으로 시작함
- `.json`으로 끝남
- 도메인과 확장자 사이에 문자가 하나 이상 있음

## 정책 파일 위치

정책 파일은 검증 대상 Dockerfile 옆에 두며 `<dockerfile-name>.rego` 이름 패턴을 사용합니다.

```text
project/
├── Dockerfile           # Main Dockerfile
├── Dockerfile.rego      # Policy for Dockerfile
├── lint.Dockerfile      # Linting Dockerfile
└── lint.Dockerfile.rego # Policy for lint.Dockerfile
```

빌드하면 Buildx가 해당하는 정책 파일을 자동으로 로드합니다.

```console
$ docker buildx build -f Dockerfile .        # Loads Dockerfile.rego
$ docker buildx build -f lint.Dockerfile .   # Loads lint.Dockerfile.rego
```

## 다음 단계

이제 HTTP 자원에 대한 기본적인 빌드 정책을 작성하는 방법을 이해했습니다. 계속 배우려면 다음을 참고하세요.

- 정책 적용하고 테스트하기: [빌드 정책 사용하기](usage.md)
- `FROM` 명령어의 컨테이너 이미지를 검증하려면 [이미지 검증](validate-images.md) 알아보기
- 빌드에 사용하는 Git 저장소를 검증하려면 [Git 검증](validate-git.md) 알아보기
- 일반적인 시나리오를 다루는 바로 복사해 쓸 수 있는 정책은 [정책 예](examples.md) 보기
- 정책의 단위 테스트 작성하기: [빌드 정책 테스트하기](testing.md)
- 정책 실패 디버깅하기: [디버깅](debugging.md)
- 사용 가능한 모든 입력 필드는 [입력 레퍼런스](inputs.md) 읽기
- 서명 검증, 증명, 그 밖의 보안 검사는 [내장 함수](built-ins.md) 확인하기
