<!-- 원문: https://docs.github.com/en/actions/how-tos/manage-runners/github-hosted-runners/connect-to-a-private-network/connect-with-oidc | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# OIDC로 API 게이트웨이 사용하기

OpenID Connect(OIDC) 토큰을 사용해 워크플로를 인증할 수 있습니다.

## OIDC와 함께 API 게이트웨이 사용하기

GitHub Actions에서는 OpenID Connect(OIDC) 토큰을 사용해 GitHub Actions 외부에서 워크플로를 인증할 수 있습니다. 예를 들어 프라이빗 네트워크의 에지에서 API 게이트웨이를 실행해 들어오는 요청을 OIDC 토큰으로 인증한 다음, 프라이빗 네트워크에서 워크플로를 대신해 API 요청을 보내게 할 수 있습니다.

다음 다이어그램은 이 솔루션의 아키텍처를 개괄적으로 보여 줍니다.

![GitHub Actions 러너에서 시작해 프라이빗 네트워크의 비공개 서비스로 끝나는 OIDC 게이트웨이 아키텍처의 다이어그램.](../../../../../../github-actions/img/help/actions/actions-oidc-gateway.png.webp)

다른 GitHub Actions 사용자가 프라이빗 네트워크의 서비스에 액세스할 수 없도록, OIDC 토큰이 GitHub Actions에서 왔다는 것뿐만 아니라 예상한 워크플로에서 왔다는 것까지 확인하는 것이 중요합니다. OIDC 클레임을 사용해 이러한 조건을 만들 수 있습니다. 자세한 내용은 [OpenID Connect 레퍼런스](../../../../reference/security/oidc.md#oidc-claims-used-to-define-trust-conditions-on-cloud-roles)를 참고하세요.

이 방식의 주요 단점은 요청을 대신 보낼 API 게이트웨이를 구현해야 하고, 네트워크의 에지에서 게이트웨이를 실행해야 한다는 것입니다.

다음과 같은 장점이 있습니다.

- 방화벽을 구성하거나 프라이빗 네트워크의 라우팅을 수정할 필요가 없습니다.
- API 게이트웨이는 상태 비저장이며 수평으로 확장되어 고가용성과 높은 처리량을 처리합니다.

자세한 내용은 github/actions-oidc-gateway 리포지토리의 [API 게이트웨이 참조 구현](https://github.com/github/actions-oidc-gateway-example)을 참고하세요. 이 구현은 사용 사례에 맞게 사용자 지정해야 하며 그대로 실행할 수 있는 상태가 아닙니다. 자세한 내용은 [OpenID Connect](../../../../concepts/security/openid-connect.md)를 참고하세요.
