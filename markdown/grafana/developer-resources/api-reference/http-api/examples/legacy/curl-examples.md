<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/examples/legacy/curl-examples/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 레거시 cURL 예제

!!! note

    Grafana 13부터 `/api` 엔드포인트는 `/apis` 라우트로 대체되면서 사용 중단됩니다. Grafana가 기존 API를 마이그레이션하는 중이므로, 현재 사용 중인 레거시 API와 정확히 일치하는 API가 아직 없을 수 있습니다.

    **이 변경은 현재 설정을 방해하거나 망가뜨리지 않습니다**. 레거시 API는 비활성화되지 않으며 계속 완전히 접근하고 사용할 수 있지만, `/api` 라우트는 더 이상 업데이트되지 않습니다.

    더 알아보려면 [Grafana의 새 API 구조](../../apis.md)를 참고하세요.

이 페이지는 cURL을 사용하여 Grafana API를 호출하는 예제를 제공합니다.

인증이 없는 대시보드에 대한 가장 기본적인 예제입니다. 기본 설치이고 필요한 익명 접근이 활성화되어 있다고 가정하면, 로컬 컴퓨터에서 다음을 테스트할 수 있습니다.

```
curl http://localhost:3000/api/search
```

다음은 기본 관리자 자격 증명을 사용하는 [기본 인증](../../../../../setup-grafana/configure-access/configure-authentication/index.md#basic-auth)을 활성화하여 Grafana를 로컬에서 실행할 때 홈 대시보드를 가져오는 cURL 명령입니다.

```
curl http://admin:admin@localhost:3000/api/search
```

[HTTP 기본 인증](../../../../../administration/roles-and-permissions/access-control/manage-rbac-roles/index.md)으로 사용자 이름과 비밀번호를 전달하려면 base64로 인코딩합니다.
이 요청에는 인증 토큰을 사용할 수 없습니다.

예를 들어 사용자 이름이 `user`이고 비밀번호가 `password`일 때 [역할과 연결된 권한을 나열](../../../../../administration/roles-and-permissions/access-control/manage-rbac-roles/index.md)하려면 다음을 사용합니다.

```
curl --location '<grafana_url>/api/access-control/builtin-roles' --user 'user:password'
```
