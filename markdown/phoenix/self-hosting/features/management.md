<!-- 원문: https://arize.com/docs/phoenix/self-hosting/features/management | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 관리

Phoenix 인스턴스를 관리하는 방법

관리자는 API를 사용해 인스턴스를 프로그래밍 방식으로 관리할 수 있습니다. 관리 API에는 시스템 API 키와 `PHOENIX_ADMIN_SECRET`으로 모두 접근할 수 있습니다

### 인증

시스템 키나 관리자 비밀로 API 호출을 인증하세요

```bash
Authorization: Bearer $PHOENIX_ADMIN_SECRET
```

### API 레퍼런스

API는 사용자, 프로젝트 등을 만들고, 업데이트하고, 삭제하는 엔드포인트를 제공합니다.

자세한 내용은 [REST API](https://arize.com/docs/phoenix/sdk-api-reference/rest-api/overview)를 참고하세요.
