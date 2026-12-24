<!-- 원문: https://docs.docker.com/engine/extend/plugins_authorization/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 접근 권한 부여 플러그인

이 문서에서는 Docker Engine에서 사용할 수 있는 Docker Engine 플러그인을 설명합니다. Docker Engine이 관리하는 플러그인에 대한 정보는 [Docker Engine 플러그인 시스템](index.md)을 참고하세요.

Docker의 기본 제공 권한 부여 모델은 전부 아니면 전무 방식입니다. Docker 데몬에 접근할 권한이 있는 사용자는 누구나 모든 Docker 클라이언트 명령을 실행할 수 있습니다. Docker의 Engine API를 사용하여 데몬에 접속하는 호출자도 마찬가지입니다. 더 강력한 접근 제어가 필요하면 권한 부여 플러그인을 만들어 Docker 데몬 구성에 추가할 수 있습니다. 권한 부여 플러그인을 사용하면 Docker 관리자가 Docker 데몬에 대한 접근을 관리하는 세분화된 접근 정책을 구성할 수 있습니다.

적절한 기술을 갖춘 사람이라면 누구나 권한 부여 플러그인을 개발할 수 있습니다. 가장 기본적으로 필요한 것은 Docker에 대한 지식, REST에 대한 이해, 탄탄한 프로그래밍 지식입니다. 이 문서에서는 권한 부여 플러그인 개발자가 사용할 수 있는 아키텍처, 상태, 메서드 정보를 설명합니다.

## 기본 원칙

Docker의 [플러그인 인프라](plugin_api.md)를 사용하면 일반 API로 타사 구성 요소를 로드하고, 제거하고, 통신하여 Docker를 확장할 수 있습니다. 접근 권한 부여 하위 시스템은 이 메커니즘을 사용하여 구축되었습니다.

이 하위 시스템을 사용하면 권한 부여 플러그인을 추가하기 위해 Docker 데몬을 다시 빌드할 필요가 없습니다. 설치된 Docker 데몬에 플러그인을 추가할 수 있습니다. 다만 새 플러그인을 추가하려면 Docker 데몬을 재시작해야 합니다.

권한 부여 플러그인은 현재 인증 컨텍스트와 명령 컨텍스트를 모두 바탕으로 Docker 데몬에 대한 요청을 승인하거나 거부합니다. 인증 컨텍스트에는 모든 사용자 세부 정보와 인증 방법이 들어 있습니다. 명령 컨텍스트에는 관련된 모든 요청 데이터가 들어 있습니다.

권한 부여 플러그인은 [Docker Plugin API](plugin_api.md)에 설명된 규칙을 따라야 합니다. 각 플러그인은 [플러그인 검색](plugin_api.md#plugin-discovery) 절에 설명된 디렉터리 안에 있어야 합니다.

!!! note "Note"

    약어 `AuthZ`와 `AuthN`은 각각 권한 부여(authorization)와 인증(authentication)을 의미합니다.

## 기본 사용자 권한 부여 메커니즘

[Docker 데몬](../security/protect-access.md)에서 TLS가 활성화되어 있으면 기본 사용자 권한 부여 흐름은 인증서 주체 이름(subject name)에서 사용자 세부 정보를 추출합니다. 즉, `User` 필드는 클라이언트 인증서 주체의 일반 이름(common name)으로 설정되고 `AuthenticationMethod` 필드는 `TLS`로 설정됩니다.

## 기본 아키텍처

플러그인을 Docker 데몬 시작 과정의 일부로 등록하는 것은 사용자의 책임입니다. 여러 플러그인을 설치하여 서로 체인으로 연결할 수 있습니다. 이 체인에는 순서를 지정할 수 있습니다. 데몬에 대한 각 요청은 체인을 순서대로 통과합니다. 모든 플러그인이 리소스에 대한 접근을 허용할 때만 접근이 허용됩니다.

CLI 또는 Engine API를 통해 Docker 데몬에 HTTP 요청이 전달되면, 인증 하위 시스템은 설치된 인증 플러그인에 요청을 전달합니다. 요청에는 사용자(호출자)와 명령 컨텍스트가 들어 있습니다. 플러그인은 요청을 허용할지 거부할지 결정할 책임이 있습니다.

아래의 시퀀스 다이어그램은 허용 및 거부 권한 부여 흐름을 나타냅니다.

![권한 부여 허용 흐름](../../../../docker/_img/authz_allow.png.webp)

![권한 부여 거부 흐름](../../../../docker/_img/authz_deny.png.webp)

플러그인으로 전송되는 각 요청에는 인증된 사용자, HTTP 헤더, 요청/응답 본문이 포함됩니다. 사용자 이름과 사용된 인증 방법만 플러그인에 전달됩니다. 가장 중요한 점은 사용자 자격 증명이나 토큰은 전달되지 않는다는 것입니다.

!!! note "Note"

    권한 부여 플러그인은 Docker 데몬의 HTTP API에 대한 요청에만 적용됩니다. gRPC 메서드 호출은 네이티브로 디스패치되든 `POST /grpc`를 통해 업그레이드되든 권한 부여 대상이 아닙니다. 또한 `Content-Type`이 `application/json`인 HTTP 요청/응답 본문은 전달되지만, 다른 유형의 본문은 데몬이 해당 데이터에 따라 동작하더라도 플러그인에 보이지 않으며 적용 판단에 사용할 수 없습니다.

`exec`와 같이 HTTP 연결을 가로챌(hijack) 수 있는 명령(`HTTP Upgrade`)의 경우, 권한 부여 플러그인은 초기 HTTP 요청에 대해서만 호출됩니다. 플러그인이 명령을 승인하면 나머지 흐름에는 권한 부여가 적용되지 않습니다. 구체적으로, 스트리밍 데이터는 권한 부여 플러그인에 전달되지 않습니다. `logs` 및 `events`와 같이 청크 분할된 HTTP 응답을 반환하는 명령의 경우 HTTP 요청만 권한 부여 플러그인에 전송됩니다.

Engine의 권한 부여 미들웨어는 실패 시 차단(fail closed) 방식으로 동작합니다. 플러그인이 오류를 반환하거나 `Allow: false`를 반환하면 요청이 거부되고 오류가 클라이언트에 표시됩니다. 플러그인도 실패 시 차단 방식으로 동작해야 합니다. 플러그인이 요청을 확실하게 평가할 수 없으면 오류 또는 `Allow: false`를 반환해야 합니다.

!!! warning "Warning"

    플러그인은 데몬으로부터 [**원시** 요청 본문](#authzpluginauthzreq)을 받으므로, 데몬이 실제로 처리할 요청을 평가한다고 확신하려면 데몬과 동일한 디코딩 의미 체계를 적용해야 합니다. 데몬은 Go의 [`encoding/json.Unmarshal`](https://pkg.go.dev/encoding/json#Unmarshal)로 JSON을 디코딩합니다.

    응답 본문에도 동일한 요구 사항이 적용됩니다. 내용 가리기(redaction)나 콘텐츠 필터링을 위해 `ResponseBody` 검사에 의존하는 플러그인은 정책을 응답이 단일 쓰기로 생성되는 엔드포인트(일반적인 REST 스타일 API 응답)로 제한해야 합니다. 응답이 스트리밍되거나 여러 번의 쓰기를 통해 [버퍼](#response-body-size-and-partial-buffering)를 초과할 가능성이 있는 명령의 경우, 보안과 관련된 결정에 `ResponseBody`를 사용하지 말고 데몬 앞의 별도 계층에서 필터링을 수행하세요.

### 응답 본문 크기와 부분 버퍼링

데몬의 HTTP 핸들러와 플러그인의 응답 권한 부여 콜백([`pkg/authorization/response.go`](https://github.com/moby/moby/blob/master/pkg/authorization/response.go)에 정의된 `responseModifier`) 사이에서 응답 본문을 보관하는 내부 버퍼의 용량은 64 KiB(`maxBufferSize`)로 고정되어 있습니다.

대부분의 비스트리밍 엔드포인트에서는 Go의 `encoding/json` 인코더가 전체 페이로드를 단일 하위 쓰기로 직렬화하므로, 총크기와 관계없이 전체 응답이 플러그인 검사를 위해 버퍼링됩니다. 위에서 언급한 스트리밍 응답 제외(예: `logs` 및 `events`)는 이 64 KiB 임계값과 스트리밍 핸들러가 사용하는 `io.WriteFlusher` 쓰기 패턴이 결합되어 나타나는 실질적인 결과입니다. 이 패턴에서는 각 쓰기가 즉시 클라이언트로 내보내지므로, 핸들러가 반환될 때는 더 이상 플러그인 검사에 사용할 수 없습니다.

요청/응답 처리 중에 일부 권한 부여 흐름에서는 Docker 데몬에 추가 쿼리를 해야 할 수 있습니다. 이러한 흐름을 완료하기 위해 플러그인은 일반 사용자와 비슷하게 데몬 API를 호출할 수 있습니다. 이러한 추가 쿼리를 사용하려면 플러그인은 관리자가 적절한 인증 및 보안 정책을 구성할 수 있는 수단을 제공해야 합니다.

## Docker 클라이언트 흐름

권한 부여 플러그인을 활성화하고 구성하려면 플러그인 개발자는 이 절에서 자세히 설명하는 Docker 클라이언트 상호 작용을 지원해야 합니다.

### Docker 데몬 설정

`--authorization-plugin=PLUGIN_ID` 형식의 전용 명령줄 플래그로 권한 부여 플러그인을 활성화합니다. 이 플래그는 `PLUGIN_ID` 값을 제공합니다. 이 값은 플러그인의 소켓이거나 사양 파일의 경로일 수 있습니다. 권한 부여 플러그인은 데몬을 재시작하지 않고도 로드할 수 있습니다. 자세한 내용은 [`dockerd` 문서](../../reference/cli/dockerd.md#configuration-reload-behavior)를 참고하세요.

```console
$ dockerd --authorization-plugin=plugin1 --authorization-plugin=plugin2,...
```

Docker의 권한 부여 하위 시스템은 여러 개의 `--authorization-plugin` 매개변수를 지원합니다.

### 권한이 있는 명령 호출(허용)

```console
$ docker pull centos
<...>
f1b10cd84249: Pull complete
<...>
```

### 권한이 없는 명령 호출(거부)

```console
$ docker pull centos
<...>
docker: Error response from daemon: authorization denied by plugin PLUGIN_NAME: volumes are not allowed.
```

### 플러그인의 오류

```console
$ docker pull centos
<...>
docker: Error response from daemon: plugin PLUGIN_NAME failed with error: AuthZPlugin.AuthZReq: Cannot connect to the Docker daemon. Is the docker daemon running on this host?.
```

## API 스키마 및 구현

Docker의 표준 플러그인 등록 방법 외에도 각 플러그인은 다음 두 가지 메서드를 구현해야 합니다.

* `/AuthZPlugin.AuthZReq` 이 요청 권한 부여 메서드는 Docker 데몬이 클라이언트 요청을 처리하기 전에 호출됩니다.

* `/AuthZPlugin.AuthZRes` 이 응답 권한 부여 메서드는 Docker 데몬에서 클라이언트로 응답이 반환되기 전에 호출됩니다.

#### /AuthZPlugin.AuthZReq

요청

```json
{
    "User":              "The user identification",
    "UserAuthNMethod":   "The authentication method used",
    "RequestMethod":     "The HTTP method",
    "RequestURI":        "The HTTP request URI",
    "RequestBody":       "Byte array containing the raw HTTP request body",
    "RequestHeader":     "Byte array containing the raw HTTP request header as a map[string][]string "
}
```

응답

```json
{
    "Allow": "Determined whether the user is allowed or not",
    "Msg":   "The authorization message",
    "Err":   "The error message if things go wrong"
}
```

#### /AuthZPlugin.AuthZRes

요청은 다음과 같습니다.

```json
{
    "User":              "The user identification",
    "UserAuthNMethod":   "The authentication method used",
    "RequestMethod":     "The HTTP method",
    "RequestURI":        "The HTTP request URI",
    "RequestBody":       "Byte array containing the raw HTTP request body",
    "RequestHeader":     "Byte array containing the raw HTTP request header as a map[string][]string",
    "ResponseBody":      "Byte array containing the raw HTTP response body",
    "ResponseHeader":    "Byte array containing the raw HTTP response header as a map[string][]string",
    "ResponseStatusCode":"Response status code"
}
```

응답은 다음과 같습니다.

```json
{
   "Allow":              "Determined whether the user is allowed or not",
   "Msg":                "The authorization message",
   "Err":                "The error message if things go wrong"
}
```

### 요청 권한 부여

각 플러그인은 두 가지 요청 권한 부여 메시지 형식을 지원해야 합니다. 하나는 데몬에서 플러그인으로, 다른 하나는 플러그인에서 데몬으로 보내는 형식입니다. 아래 표는 각 메시지에 필요한 내용을 자세히 설명합니다.

#### 데몬 -> 플러그인

이름 | 타입 | 설명
-----------------------|-------------------|-------------------------------------------------------
User | string | 사용자 식별 정보
Authentication method | string | 사용된 인증 방법
Request method | enum | HTTP 메서드(GET/DELETE/POST)
Request URI | string | 클라이언트가 보낸, API 버전을 포함한 HTTP 요청 URI(예: v.1.17/containers/json)
Request headers | map[string]string | 키-값 쌍으로 된 요청 헤더(authorization 헤더 제외)
Request body | []byte | 원시 요청 본문

#### 플러그인 -> 데몬

이름 | 타입 | 설명
--------|--------|----------------------------------------------------------------------------------
Allow | bool | 요청이 허용되는지 거부되는지를 나타내는 불리언 값
Msg | string | 권한 부여 메시지(접근이 거부된 경우 클라이언트에 반환됨)
Err | string | 오류 메시지(플러그인에서 오류가 발생한 경우 클라이언트에 반환됨. 제공된 문자열 값은 로그에 나타날 수 있으므로 기밀 정보를 포함하지 않아야 함)

### 응답 권한 부여

플러그인은 두 가지 권한 부여 메시지 형식을 지원해야 합니다. 하나는 데몬에서 플러그인으로, 다른 하나는 플러그인에서 데몬으로 보내는 형식입니다. 아래 표는 각 메시지에 필요한 내용을 자세히 설명합니다.

#### 데몬 -> 플러그인

이름 | 타입 | 설명
----------------------- |------------------ |----------------------------------------------------
User | string | 사용자 식별 정보
Authentication method | string | 사용된 인증 방법
Request method | string | HTTP 메서드(GET/DELETE/POST)
Request URI | string | 클라이언트가 보낸, API 버전을 포함한 HTTP 요청 URI(예: v.1.17/containers/json)
Request headers | map[string]string | 키-값 쌍으로 된 요청 헤더(authorization 헤더 제외)
Request body | []byte | 원시 요청 본문
Response status code | int | Docker 데몬의 상태 코드
Response headers | map[string]string | 키-값 쌍으로 된 응답 헤더
Response body | []byte | 원시 Docker 데몬 응답 본문

#### 플러그인 -> 데몬

이름 | 타입 | 설명
--------|--------|----------------------------------------------------------------------------------
Allow | bool | 응답이 허용되는지 거부되는지를 나타내는 불리언 값
Msg | string | 권한 부여 메시지(접근이 거부된 경우 클라이언트에 반환됨)
Err | string | 오류 메시지(플러그인에서 오류가 발생한 경우 클라이언트에 반환됨. 제공된 문자열 값은 로그에 나타날 수 있으므로 기밀 정보를 포함하지 않아야 함)
