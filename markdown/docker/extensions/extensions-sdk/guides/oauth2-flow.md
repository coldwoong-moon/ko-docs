<!-- 원문: https://docs.docker.com/extensions/extensions-sdk/guides/oauth2-flow/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 인증

!!! note "Note"

    이 페이지는 인증 과정을 처리하고 액세스 토큰을 반환하는 Google, Entra ID(이전 Azure AD), Okta 같은 ID 공급자(IdP)가 이미 있다고 가정합니다.

사용자가 웹 브라우저를 통해 OAuth 2.0으로 확장에서 인증하고 다시 확장으로 돌아오게 하는 방법을 알아봅니다.

OAuth 2.0에서 "권한 부여 유형(grant type)"이라는 용어는 애플리케이션이 액세스 토큰을 얻는 방식을 가리킵니다. OAuth 2.0은 여러 권한 부여 유형을 정의하지만, 이 페이지에서는 Authorization Code 권한 부여 유형을 사용해 확장에서 사용자를 인가하는 방법만 설명합니다.

## Authorization Code 권한 부여 흐름

Authorization Code 권한 부여 유형은 기밀 클라이언트와 공개 클라이언트가 인가 코드(authorization code)를 액세스 토큰으로 교환하는 데 사용됩니다.

사용자가 리디렉션 URL을 통해 클라이언트로 돌아오면 애플리케이션은 URL에서 인가 코드를 가져와 액세스 토큰을 요청하는 데 사용합니다.

![OAuth 2.0 흐름](../../../../../docker/extensions/extensions-sdk/guides/images/oauth.png.webp)

위 이미지는 다음을 보여 줍니다.

- Docker 확장이 사용자에게 데이터 접근을 인가해 달라고 요청합니다.
- 사용자가 접근을 허용하면 확장은 사용자의 접근 허가와 클라이언트를 식별하는 인증 세부 정보를 전달하면서 서비스 공급자에게 액세스 토큰을 요청합니다.
- 그러면 서비스 공급자가 이 세부 정보를 검증하고 액세스 토큰을 반환합니다.
- 확장은 액세스 토큰을 사용해 서비스 공급자에게 사용자 데이터를 요청합니다.

### OAuth 2.0 용어

- Auth URL: 인가 코드를 가져오기 위한 API 공급자 인가 서버의 엔드포인트.
- Redirect URI: 인증 후 리디렉션할 클라이언트 애플리케이션 콜백 URL. API 공급자에 등록되어 있어야 합니다.

사용자가 사용자 이름과 비밀번호를 입력하면 인증이 완료됩니다.

## 사용자를 인증하는 브라우저 페이지 열기

확장 UI에서, 선택하면 브라우저에 새 창을 열어 사용자를 인증하는 버튼을 제공할 수 있습니다.

[ddClient.host.openExternal](../dev/api/dashboard.md#open-a-url) API를 사용해 브라우저에서 인증 URL을 여세요. 예를 들면 다음과 같습니다.

```typescript
window.ddClient.openExternal("https://authorization-server.com/authorize?
  response_type=code
  &client_id=T70hJ3ls5VTYG8ylX3CZsfIu
  &redirect_uri=${REDIRECT_URI});
```

## 인가 코드와 액세스 토큰 얻기

사용 중인 OAuth 앱에 `docker-desktop://dashboard/extension-tab?extensionId=awesome/my-extension`을 `redirect_uri`로 등록하고 인가 코드를 쿼리 매개변수로 이어 붙이면 확장 UI에서 인가 코드를 얻을 수 있습니다. 그러면 확장 UI 코드가 해당하는 code 쿼리 매개변수를 읽을 수 있습니다.

!!! important "Important"

    이 기능을 사용하려면 Docker Desktop의 확장 SDK 0.3.3이 필요합니다. [이미지 레이블](../extensions/labels.md)의 `com.docker.desktop.extension.api.version`으로 설정한 확장의 필수 SDK 버전이 0.3.3보다 높은지 확인해야 합니다.

#### 인가

이 단계에서 사용자는 브라우저에 자격 증명을 입력합니다. 인가가 완료되면 사용자는 확장 사용자 인터페이스로 다시 리디렉션되고, 확장 UI 코드는 URL의 쿼리 매개변수에 포함된 인가 코드를 사용할 수 있습니다.

#### 인가 코드 교환하기

다음으로 인가 코드를 액세스 토큰으로 교환합니다.

확장은 다음 매개변수와 함께 0Auth 인가 서버에 `POST` 요청을 보내야 합니다.

```text
POST https://authorization-server.com/token
&client_id=T70hJ3ls5VTYG8ylX3CZsfIu
&client_secret=YABbyHQShPeO1T3NDQZP8q5m3Jpb_UPNmIzqhLDCScSnRyVG
&redirect_uri=${REDIRECT_URI}
&code=N949tDLuf9ai_DaOKyuFBXStCNMQzuQbtC1QbvLv-AXqPJ_f
```

!!! note "Note"

    이 예제에서는 클라이언트의 자격 증명이 `POST` 쿼리 매개변수에 포함됩니다. OAuth 인가 서버는 자격 증명을 HTTP Basic Authentication 헤더로 보내도록 요구하거나 다른 형식을 지원할 수도 있습니다. 자세한 내용은 OAuth 공급자의 문서를 참고하세요.

### 액세스 토큰 저장하기

Docker Extensions SDK는 시크릿을 저장하는 특정 메커니즘을 제공하지 않습니다.

액세스 토큰을 저장하는 데 외부 스토리지를 사용하는 것을 적극 권장합니다.

!!! note "Note"

    사용자 인터페이스의 Local Storage는 확장 간에 격리되며(확장은 다른 확장의 로컬 스토리지에 접근할 수 없음), 사용자가 확장을 제거하면 해당 확장의 로컬 스토리지는 삭제됩니다.

## 다음 단계

[확장을 게시하고 배포](../extensions/index.md)하는 방법을 알아보세요.
