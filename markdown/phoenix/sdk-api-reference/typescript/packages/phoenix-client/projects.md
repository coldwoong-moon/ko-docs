<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/typescript/packages/phoenix-client/projects | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 프로젝트

프로젝트를 나열하고 프로젝트의 보존 정책과 주석 설정 할당 관리하기

projects 모듈은 Phoenix 프로젝트를 나열하고, 기존 트레이스 보존 정책을 프로젝트에 할당하며, 프로젝트가 사용하는 주석 설정을 관리합니다.

## 프로젝트 나열하기

`getProjects`는 커서 페이지네이션을 자동으로 처리합니다. 대소문자를 구분하지 않는 서버 측 부분 문자열 필터를 적용하려면 `nameContains`를 사용하세요.

```ts
import { getProjects } from "@arizeai/phoenix-client/projects";

const projects = await getProjects({ nameContains: "support" });

for (const project of projects) {
  console.log(`${project.name} (${project.id})`);
}
```

## 보존 정책 할당하기

`setProjectRetentionPolicy`는 프로젝트 이름이나 프로젝트 GlobalID와, 기존 트레이스 보존 정책의 GlobalID를 받습니다.

```ts
import { setProjectRetentionPolicy } from "@arizeai/phoenix-client/projects";

const assignment = await setProjectRetentionPolicy({
  projectName: "support-bot",
  policyId: "UHJvamVjdFRyYWNlUmV0ZW50aW9uUG9saWN5OjI=",
});

console.log(assignment.project_id, assignment.policy_id);
```

프로젝트는 `projectName`, `projectId`, 또는 축약형 `project`로 선택할 수 있습니다. `projectId`는 프로젝트의 GlobalID여야 합니다.

이 헬퍼는 프로젝트가 기존 보존 정책 중 어느 것을 사용할지만 변경합니다. 보존 정책을 만들거나 읽거나 업데이트하거나 삭제하지 않습니다. 정책 CRUD는 TypeScript 클라이언트의 projects 헬퍼 범위 밖입니다.

## 기본 정책으로 되돌리기

명시적 할당을 제거하고 프로젝트를 Phoenix의 기본 보존 정책으로 되돌리려면 `policyId`로 `null`을 전달하세요.

```ts
await setProjectRetentionPolicy({
  projectId: "UHJvamVjdDox",
  policyId: null,
});
```

인증이 활성화되어 있으면 보존 정책을 할당하거나 되돌리는 데 관리자 권한이 필요합니다. 잘못된 정책 GlobalID는 `422` 응답을 내고, 권한이 없는 호출자는 `403`을 받습니다. 클라이언트는 둘 다 `HttpError` 인스턴스로 드러냅니다.

## 주석 설정 할당하기

주석 설정은 프로젝트의 트레이스, 스팬, 세션에 기록할 수 있는 주석을 정의합니다. 이 헬퍼는 프로젝트가 기존 설정 중 어느 것을 사용할지를 변경합니다. 설정 자체를 만들거나 업데이트하거나 삭제하지 않습니다. 네 헬퍼 모두 Phoenix 서버 17.16.0 이상이 필요합니다.

```ts
import {
  assignProjectAnnotationConfig,
  listProjectAnnotationConfigs,
  setProjectAnnotationConfigs,
  unassignProjectAnnotationConfig,
} from "@arizeai/phoenix-client/projects";

// Assign a config by name or GlobalID. Assigning an already-assigned config is a no-op.
const correctness = await assignProjectAnnotationConfig({
  projectName: "support-bot",
  configName: "correctness",
});

// Unassign a config. Unassigning a config that isn't assigned is a no-op.
await unassignProjectAnnotationConfig({
  projectName: "support-bot",
  configId: correctness.id,
});

// List every assigned config (pagination is handled automatically)
const configs = await listProjectAnnotationConfigs({ projectName: "support-bot" });

// Replace the whole set, keeping only categorical configs; configs not listed are unassigned
await setProjectAnnotationConfigs({
  projectName: "support-bot",
  configIds: configs
    .filter((config) => config.type === "CATEGORICAL")
    .map((config) => config.id),
});

// Clear every assignment
await setProjectAnnotationConfigs({ projectName: "support-bot", configIds: [] });
```

설정은 `configName`, `configId`, 또는 둘 중 어느 것이든 받는 축약형 `config` 가운데 정확히 하나로 선택하세요. 설정 이름에 `/`가 들어 있으면 서버가 URL 경로에서 라우팅할 수 없으므로 `configId`를 사용하세요.

이 작업에서는 서버가 이름을 받지 않으므로 `setProjectAnnotationConfigs`는 설정 GlobalID만 받습니다. 알 수 없거나 잘못된 설정 ID는 `422` 응답을 내고, 없는 프로젝트는 `404`를 냅니다. 단일 설정 헬퍼는 프로젝트나 설정이 없으면 `404`를 반환합니다. 클라이언트는 이 모두를 `HttpError` 인스턴스로 드러냅니다.
