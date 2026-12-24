<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/typescript/packages/phoenix-client/users | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 사용자

@arizeai/phoenix-client로 현재 Phoenix 사용자 가져오기

users 모듈은 클라이언트의 현재 자격 증명에 연결된 사용자를 식별합니다.

## 현재 사용자 가져오기

```ts
import { getCurrentUser } from "@arizeai/phoenix-client/users";

const user = await getCurrentUser();

if (user.auth_method === "ANONYMOUS") {
  console.log("Authentication is disabled");
} else {
  console.log(`${user.username} has the ${user.role} role`);
}
```

`getCurrentUser()`는 생성된 Phoenix API 사용자 유니언을 반환합니다. 인증을 사용하는 배포는 로컬, OAuth 2, LDAP 사용자 프로필을 반환합니다. 인증이 비활성화되어 있으면 `{ auth_method: "ANONYMOUS" }`를 반환합니다. 잘못된 자격 증명은 `status`가 `401`인 `HttpError`로 거부되며, 그 밖의 권한 부여 실패도 해당 HTTP 상태를 유지합니다.

사용자 지정 설정이 필요하면 클라이언트를 명시적으로 전달하세요.

```ts
import { createClient } from "@arizeai/phoenix-client";
import { getCurrentUser } from "@arizeai/phoenix-client/users";

const client = createClient({
  options: { baseUrl: "https://phoenix.example.com" },
});

const user = await getCurrentUser({ client });
```
