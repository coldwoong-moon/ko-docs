<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/typescript/packages/phoenix-client/datasets | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 데이터셋

@arizeai/phoenix-client로 데이터셋을 만들고 재사용 가능한 데이터셋 레이블 관리하기

데이터셋은 실험 실행의 토대입니다. `@arizeai/phoenix-client/datasets` 진입점은 데이터셋 생성(이름을 기준으로 업서트), 레코드 확인, 예제 추가, 분할 관리, 그리고 전역 데이터셋 레이블 리소스와 그 데이터셋 할당을 모두 다룹니다.

## 데이터셋 만들기

```ts
import { createDataset } from "@arizeai/phoenix-client/datasets";

const { datasetId } = await createDataset({
  name: "support-eval",
  description: "Support questions with expected answers",
  examples: [
    {
      id: "order-tracking",
      input: { question: "Where is my order?" },
      output: { answer: "Use the tracking page in your account." },
      metadata: { channel: "chat" },
    },
    {
      id: "password-reset",
      input: { question: "How do I reset my password?" },
      output: { answer: "Use the forgot password flow." },
      metadata: { channel: "chat" },
    },
  ],
});
```

`id`는 선택 사항입니다. 지정할 때는 예제마다 고유한 값을 주세요. 예제 ID는 데이터셋마다 고유하므로 같은 데이터셋의 여러 예제에 같은 ID를 다시 쓰면 오류입니다. 안정적이고 고유한 `id`는 `createDataset()`이 업서트할 때 일치 여부를 판단하는 기준이며, 아래의 분할 헬퍼에 서버가 생성한 `nodeId` 대신 전달할 수 있는 값입니다. `id`를 생략하면 서버가 대신 생성합니다.

## 업서트 또는 추가

`createDataset()`은 이름을 기준으로 업서트합니다. 같은 이름으로 다시 실행하면 전달한 예제와 일치하도록 기존 데이터셋을 업데이트하며, 변경 사항이 없는 업로드는 아무 작업도 하지 않습니다. 기존 예제를 유지하면서 더 추가하려면 추가 예제로 `createDataset()`을 다시 실행하는 대신 `appendDatasetExamples()`를 사용하세요.

```ts
import {
  appendDatasetExamples,
  createDataset,
} from "@arizeai/phoenix-client/datasets";

const dataset = await createDataset({
  name: "support-eval",
  description: "Support questions with expected answers",
  examples: [
    {
      id: "order-tracking",
      input: { question: "Where is my order?" },
      output: { answer: "Use the tracking page in your account." },
    },
  ],
});

await appendDatasetExamples({
  dataset,
  examples: [
    {
      id: "password-reset",
      input: { question: "How do I reset my password?" },
      output: { answer: "Use the forgot password flow." },
    },
  ],
});
```

`createDataset()`은 `{ datasetId }`를 반환하므로 이 객체를 추가 호출이나 실험 호출의 데이터셋 선택자로 바로 전달할 수 있습니다.

## 레이블로 데이터셋 정리하기

데이터셋 레이블 할당 헬퍼는 데이터셋 이름이나 Phoenix GlobalID를 받습니다. 레이블 ID는 데이터셋 레이블 API가 반환하거나 Phoenix에 표시되는 Phoenix GlobalID입니다. 다음 워크플로는 공유 레이블을 만들어 데이터셋에 적용한 다음, 교체를 사용해 데이터셋의 정리 상태를 선언적으로 만듭니다.

```ts
import { createClient } from "@arizeai/phoenix-client";
import {
  addLabelToDataset,
  createDatasetLabel,
  listLabelsForDataset,
  removeLabelFromDataset,
  replaceLabelsForDataset,
} from "@arizeai/phoenix-client/datasets";

const client = createClient();
const goldenLabel = await createDatasetLabel({
  client,
  name: "golden",
  color: "#00cc88",
  description: "Curated datasets for release qualification",
});

const goldenLabelId = goldenLabel.id;
const dataset = { datasetName: "support-eval" };

// Safe to retry: applying an existing assignment is a no-op.
await addLabelToDataset({ client, dataset, labelId: goldenLabelId });
console.log(await listLabelsForDataset({ client, dataset }));

// Make this the dataset's complete label set. Pass [] to clear all labels.
await replaceLabelsForDataset({
  client,
  dataset,
  labelIds: [goldenLabelId],
});

// This only removes the assignment; it does not delete the shared label.
await removeLabelFromDataset({
  client,
  dataset,
  labelId: goldenLabelId,
});
```

할당 엔드포인트에는 Phoenix 서버 17.16.0 이상이 필요합니다. 할당 추가와 제거는 멱등적이며, `replaceLabelsForDataset()`은 `labelIds`를 원하는 전체 집합으로 취급합니다.

## 데이터셋 상태 다시 읽기

데이터셋을 만든 뒤 살펴보려면 `getDataset`, `getDatasetExamples`, `getDatasetInfo`를 사용하세요.

## 기존 데이터셋의 분할 관리하기

데이터셋이 만들어진 뒤 학습, 테스트, 검증 또는 그 밖의 이름 있는 하위 집합을 관리하려면 `createDatasetSplit`, `updateDatasetSplit`, `deleteDatasetSplit`을 사용하세요. 데이터셋은 이름이나 GlobalID로 선택합니다. 포함할 예제는 사용자가 지정한 `id`나 `getDatasetExamples`가 반환하는 Phoenix `nodeId`로 지정합니다.

```ts
import {
  createDatasetSplit,
  deleteDatasetSplit,
  getDatasetExamples,
  updateDatasetSplit,
} from "@arizeai/phoenix-client/datasets";

const datasetIdentifier = "support-eval";
const dataset = { datasetName: datasetIdentifier };
const { examples } = await getDatasetExamples({
  dataset,
});
const [firstExample, secondExample] = examples;
if (firstExample == null || secondExample == null) {
  throw new Error("At least two examples are required to demonstrate split updates");
}

const testSplit = await createDatasetSplit({
  dataset,
  name: "test",
  description: "Held-out evaluation examples",
  exampleIds: [firstExample.id],
});

// Only provided fields change. Adding an existing member or removing a
// non-member is an idempotent no-op.
await updateDatasetSplit({
  dataset,
  splitId: testSplit.id,
  description: "Reviewed held-out examples",
  addExampleIds: [secondExample.id],
  removeExampleIds: [firstExample.id],
});

// Deleting a split removes its memberships, not the underlying examples.
await deleteDatasetSplit({
  dataset,
  splitId: testSplit.id,
});
```

분할 이름은 Phoenix 인스턴스 전체에서 고유합니다. 이미 있는 이름으로 분할을 만들거나 이름을 바꾸면 HTTP 409로 실패합니다. 이 헬퍼에는 Phoenix 서버 19.20.0 이상이 필요합니다. 19.20.0부터 20.15.0까지의 서버는 포함할 예제를 `nodeId`로만 찾습니다. 사용자가 지정한 `id` 값은 20.15.0 다음 릴리스부터 허용되므로, 더 오래된 서버를 대상으로 할 때는 `nodeId`를 전달하세요.

## 데이터셋 레이블 리소스 관리하기

데이터셋 레이블은 데이터셋을 정리하기 위한 재사용 가능한 전역 리소스입니다. datasets 진입점은 이 리소스의 목록 조회, 개별 조회, 생성, 업데이트, 삭제를 위한 타입이 지정된 헬퍼를 제공합니다.

!!! warning

    데이터셋 레이블 **리소스**와 데이터셋 레이블 **할당**은 서로 다릅니다. 이 헬퍼는 전역 리소스 자체를 관리하며 데이터셋에 레이블을 붙이지 않습니다. 할당은 기존 리소스를 하나의 데이터셋에 연결합니다. 할당을 제거해도 레이블 리소스는 유지되지만, 리소스를 삭제하면 할당된 모든 데이터셋에서 제거됩니다.

### 레이블 만들기와 읽기

이름은 Phoenix 전체에서 고유합니다. 이미 있는 이름으로 레이블을 만들면 `status`가 `409`인 `HttpError`로 거부됩니다.

```ts
import { HttpError } from "@arizeai/phoenix-client";
import {
  createDatasetLabel,
  getDatasetLabel,
} from "@arizeai/phoenix-client/datasets";

try {
  const created = await createDatasetLabel({
    name: "golden",
    color: "#00cc88",
    description: "Curated reference datasets",
  });

  const label = await getDatasetLabel({ labelId: created.id });
  console.log(label.name);
} catch (error) {
  if (error instanceof HttpError && error.status === 409) {
    console.error("That dataset label name already exists.");
  }
}
```

### 커서 페이지네이션으로 레이블 목록 조회하기

`listDatasetLabels()`는 한 번에 한 페이지를 반환합니다. 결과의 `nextCursor`를 다음 요청의 `cursor`로 전달하세요.

```ts
import { listDatasetLabels } from "@arizeai/phoenix-client/datasets";

let cursor: string | null | undefined;

do {
  const page = await listDatasetLabels({ cursor, limit: 100 });

  for (const label of page.datasetLabels) {
    console.log(label.id, label.name);
  }

  cursor = page.nextCursor;
} while (cursor != null);
```

### 레이블 업데이트 또는 삭제하기

업데이트는 부분적으로 적용됩니다. 생략한 필드는 그대로 유지되고, `description: null`은 설명을 지웁니다. 전역 레이블을 삭제하면 그 레이블의 모든 할당도 제거됩니다.

```ts
import {
  deleteDatasetLabel,
  updateDatasetLabel,
} from "@arizeai/phoenix-client/datasets";

const labelId = "RGF0YXNldExhYmVsOjE=";

await updateDatasetLabel({ labelId, description: null });
await deleteDatasetLabel({ labelId });
```

| 헬퍼 | 용도 |
|---|---|
| `listDatasetLabels` | 전역 리소스를 커서로 페이지를 나눠 한 페이지 반환 |
| `getDatasetLabel` | 레이블 ID로 전역 리소스 하나 읽기 |
| `createDatasetLabel` | 고유한 이름을 가진 재사용 가능한 리소스 생성 |
| `updateDatasetLabel` | 리소스의 이름, 색상, 설명을 부분 업데이트 |
| `deleteDatasetLabel` | 리소스와 그 모든 할당 삭제 |

데이터셋 할당은 별도의 `/v1/datasets/{dataset_identifier}/labels` 라우트를 사용합니다. 이 라우트는 기존 레이블 중 어떤 것을 데이터셋에 적용할지 제어하며, 여기서 설명하는 전역 리소스를 만들거나 업데이트하거나 삭제하지 않습니다.
