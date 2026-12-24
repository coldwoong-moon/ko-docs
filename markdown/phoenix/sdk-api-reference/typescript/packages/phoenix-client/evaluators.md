<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/typescript/packages/phoenix-client/evaluators | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 평가자

`@arizeai/phoenix-client`의 evaluators 모듈은 평가자를 만들고 프로젝트와 데이터셋에 추가합니다. 평가자는 프롬프트나 코드를 담습니다. [프로젝트 평가자](../../../../evaluation/project-evaluators/overview.md)는 프로젝트의 새 스팬, 트레이스, 세션에서 평가자를 실행합니다. [데이터셋 평가자](../../../../datasets-and-experiments/how-to-experiments/how-to-dataset-evaluators.md)는 플레이그라운드에서 실행하는 실험에서 평가자를 실행합니다.

평가자를 변경하면 그 평가자를 사용하는 모든 프로젝트 평가자와 데이터셋 평가자에 적용됩니다. 각 함수에는 Phoenix 서버 23.0.0 이상이 필요하며, 더 오래된 서버에서는 예외를 던집니다.

## 평가자 유형

| 타입 | 생성 방법 | 데이터셋 평가자 | 프로젝트 평가자 | 편집과 삭제 |
|---|---|---|---|---|
| `llm` | 기존 프롬프트 버전으로 `createEvaluator` | 예 | 예 | `updateEvaluator`, `deleteEvaluator` |
| `code` | 첫 번째 버전과 함께 `createEvaluator` | 예 | 예 | `updateEvaluator`, `createCodeEvaluatorVersion`, `deleteEvaluator` |
| `decision` | Phoenix UI | 예 | 예 | Phoenix UI |
| `builtin` | Phoenix에 포함 | 예 | 아니요 | 불가능 |

먼저 평가자를 만든 다음 `id`로 프로젝트나 데이터셋에 추가하세요. LLM 평가자라면 평가자보다 먼저 프롬프트를 만드세요. 삭제는 반대 순서로 합니다. 프로젝트 평가자나 데이터셋 평가자, 평가자, 프롬프트 순입니다.

## 오류

실패한 요청은 `HttpError`를 던집니다. `error.status`는 HTTP 상태입니다. 서버가 실패를 설명하면 `error.problem`에 [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457) 문제 세부 정보가 들어 있습니다. 그렇지 않으면 `error.problem`은 `undefined`입니다. 예를 들어 401이거나 프록시에서 온 본문이 JSON이 아닌 경우입니다.

```ts
import { HttpError } from "@arizeai/phoenix-client";
import { createEvaluator } from "@arizeai/phoenix-client/evaluators";

try {
  await createEvaluator({ evaluator });
} catch (error) {
  if (error instanceof HttpError && error.problem?.code === "already_exists") {
    console.log("reusing", error.problem.existing_id);
  } else {
    throw error;
  }
}
```

| 필드 | 값 |
|---|---|
| `code` | `validation_error`, `invalid_argument`, `not_found`, `already_exists`, `conflict`, `forbidden`, `insufficient_storage`, `error` 중 하나. `problem.type`은 `urn:phoenix:problem:<code>`입니다. 새 코드가 추가될 수 있으므로 알 수 없는 코드는 `error.status`로 처리하세요. |
| `reason` | 일부 `conflict` 오류의 세부 사유. 알 수 없는 사유는 `code`로 처리하세요. |
| `existing_id` | `already_exists`인 경우: 그 이름을 가진 객체의 ID. |
| `current_version_id` | `version_mismatch`인 경우: 현재 버전의 ID. 평가자에 버전이 없으면 `null`. |
| `binding_counts` | `still_bound`인 경우: `{ project: number, dataset: number }`. 평가자를 사용하는 프로젝트 평가자와 데이터셋 평가자의 수. |
| `detail` | 사람을 위한 메시지. `detail`이 아니라 `code`와 `reason`으로 분기하세요. |

| 사유 | 원인 | 조치 |
|---|---|---|
| `still_bound` | 프로젝트 평가자나 데이터셋 평가자가 사용하는 평가자를 삭제하려고 합니다. | 그 평가자들을 먼저 삭제하세요. |
| `version_mismatch` | `expectedCurrentVersionId`가 현재 버전이 아닙니다. | 평가자를 다시 가져와 비교한 뒤 재시도하세요. 다른 배포가 먼저 이루어질 수 있으므로 오류에 있는 버전으로 재시도하지 마세요. |
| `concurrent_change` | 다른 요청이 같은 객체를 동시에 변경했습니다. | 같은 요청을 다시 보내세요. |

## 평가자 목록 조회와 읽기

```ts
import {
  getEvaluator,
  getEvaluators,
} from "@arizeai/phoenix-client/evaluators";

for (const evaluator of await getEvaluators({ type: "builtin" })) {
  console.log(evaluator.id, evaluator.name);
}

const evaluator = await getEvaluator({ evaluatorId: "<evaluator-id>" });
if (evaluator.type === "code") {
  console.log(evaluator.current_version_id, evaluator.source_code);
} else if (evaluator.type === "llm") {
  // `selector.type` is `version` when pinned, or `latest` for an evaluator
  // that follows the prompt's newest version
  console.log(evaluator.prompt.selector, evaluator.prompt.resolved_prompt_version_id);
}
```

`getEvaluators`는 모든 페이지를 가져옵니다. 각 평가자에는 현재 코드나 프롬프트가 포함되므로, 평가자 하나를 찾으려면 `name`이나 `limit`를 전달하세요.

## LLM 평가자 만들기

LLM 평가자는 프롬프트의 한 버전을 실행합니다. 프롬프트에는 출력마다 도구가 있어야 합니다. 도구는 출력과 이름이 같고, 레이블을 나열하는 `label` 매개변수가 있는 함수입니다. 모델은 도구를 호출해 답합니다. `explanation` 매개변수는 선택 사항이며 결과에 설명을 추가합니다. 모델이 반드시 도구를 호출하도록 `tool_choice`를 `one_or_more`로 설정하세요.

```ts
import { createEvaluator } from "@arizeai/phoenix-client/evaluators";
import { createPrompt, promptVersion } from "@arizeai/phoenix-client/prompts";

const judgePrompt = await createPrompt({
  name: "cites-policy-judge",
  version: {
    ...promptVersion({
      modelProvider: "OPENAI",
      modelName: "gpt-4o-mini",
      template: [
        {
          role: "user",
          content: "Does this support reply cite the policy it relies on?\n\n{{output}}",
        },
      ],
    }),
    tools: {
      type: "tools",
      tools: [
        {
          type: "function",
          function: {
            name: "cites-policy",
            parameters: {
              type: "object",
              properties: {
                label: { type: "string", enum: ["yes", "no"] },
                explanation: { type: "string" },
              },
              required: ["label"],
            },
          },
        },
      ],
      tool_choice: { type: "one_or_more" },
    },
  },
});

const evaluator = await createEvaluator({
  evaluator: {
    type: "llm",
    name: "cites-policy",
    description: "Whether a support reply cites the policy it relies on",
    prompt: {
      selector: { type: "version", prompt_version_id: judgePrompt.id },
    },
    output_configs: [
      {
        type: "CATEGORICAL",
        name: "cites-policy",
        optimization_direction: "MAXIMIZE",
        values: [
          { label: "yes", score: 1 },
          { label: "no", score: 0 },
        ],
      },
    ],
  },
});
```

- 각 출력은 범주형이어야 하고 고유한 이름을 가져야 합니다. 출력이나 `description`이 프롬프트와 맞는지는 아무것도 확인하지 않습니다. 모델이 어떤 출력의 도구를 호출하지 않거나 목록에 없는 레이블을 내면 그 출력은 실패합니다.
- 이름은 평가자 사이에서 고유해야 합니다. 이미 사용 중인 이름은 `already_exists`와 함께 `409`를 반환합니다.
- `createEvaluator`는 프롬프트에 `evaluator` 레이블과 버전을 고정하는 태그를 추가합니다. 그 외에는 프롬프트를 변경하지 않습니다.

## 코드 평가자 만들기

`type: "code"`를 지정한 `createEvaluator`는 코드 평가자와 그 첫 번째 버전을 만듭니다. `getSandboxConfigs`는 코드 평가자를 실행할 수 있는 샌드박스를 나열합니다. `is_usable`이 `true`인 것을 사용하세요.

```ts
import { readFile } from "node:fs/promises";

import {
  createEvaluator,
  getSandboxConfigs,
} from "@arizeai/phoenix-client/evaluators";

const [sandbox] = (await getSandboxConfigs({ language: "PYTHON" })).filter(
  (config) => config.is_usable
);

const evaluator = await createEvaluator({
  evaluator: {
    type: "code",
    name: "response-length",
    source_code: await readFile("evaluator.py", "utf8"),
    language: "PYTHON",
    sandbox_config_id: sandbox.id,
    input_mapping: { literal_mapping: {}, path_mapping: { output: "output" } },
    output_configs: [
      { type: "CONTINUOUS", name: "score", optimization_direction: "MAXIMIZE" },
    ],
  },
});
```

`output_configs`에는 출력이 하나 이상 필요합니다. 이름은 평가자 사이에서 고유해야 합니다. 이미 사용 중인 이름은 `already_exists`와 함께 `409`를 반환합니다.

## 코드 버전 배포하기

코드의 각 버전은 고정되어 있습니다. `createCodeEvaluatorVersion`은 버전을 추가합니다. 이때 `configuration`(샌드박스, 입력 매핑, 출력, 설명)을 같은 트랜잭션에서 적용합니다. 프로젝트 평가자나 데이터셋 평가자가 새 코드를 이전 설정으로 실행하는 일은 없습니다.

```ts
import { readFile } from "node:fs/promises";

import {
  createCodeEvaluatorVersion,
  getEvaluator,
} from "@arizeai/phoenix-client/evaluators";

const current = await getEvaluator({ evaluatorId: "<code-evaluator-id>" });
if (current.type !== "code") throw new Error("Expected a code evaluator");

const version = await createCodeEvaluatorVersion({
  evaluatorId: current.id,
  sourceCode: await readFile("evaluator.py", "utf8"),
  expectedCurrentVersionId: current.current_version_id ?? undefined,
  configuration: {
    output_configs: [
      { type: "CONTINUOUS", name: "score", optimization_direction: "MAXIMIZE" },
    ],
  },
});
console.log(version.id, version.was_created);
```

- `expectedCurrentVersionId`는 선택 사항입니다. 그 버전 뒤에 다른 버전이 추가되었다면 서버는 `409`로 배포를 거부합니다.
- 코드가 현재 버전과 같으면 함수는 `was_created: false`와 함께 현재 버전을 반환합니다. 현재 버전만 비교하므로 더 오래된 버전의 코드를 쓰면 새 버전이 만들어집니다.
- `getCodeEvaluatorVersions`는 버전을 최신순으로 나열합니다.

## 평가자 업데이트하기

```ts
import { updateEvaluator } from "@arizeai/phoenix-client/evaluators";

await updateEvaluator({
  evaluatorId: "<code-evaluator-id>",
  patch: { type: "code", description: "1 when the answer has at most 50 words, otherwise 0" },
});

await updateEvaluator({
  evaluatorId: "<llm-evaluator-id>",
  patch: {
    type: "llm",
    prompt: {
      selector: { type: "version", prompt_version_id: "<prompt-version-id>" },
    },
  },
});
```

`patch.type`은 평가자와 일치해야 하며, 패치에는 그 외의 필드가 하나 이상 필요합니다. 생략한 필드는 값을 유지합니다.

- 프롬프트를 변경하려면 `createPrompt`로 버전을 만든 다음 `prompt: { selector: { type: "version", prompt_version_id } }`로 선택하세요. 다른 프롬프트의 버전을 선택하면 평가자가 그 프롬프트로 옮겨 갑니다.
- LLM 평가자의 `description`이나 출력이 프롬프트와 맞는지는 아무것도 확인하지 않습니다.

## 평가자 삭제하기

```ts
import { deleteEvaluator } from "@arizeai/phoenix-client/evaluators";
import { deletePrompt } from "@arizeai/phoenix-client/prompts";

await deleteEvaluator({ evaluatorId: "<llm-evaluator-id>" });
await deletePrompt({ prompt: { name: "cites-policy-judge" } });
```

- `deleteEvaluator`는 어떤 프로젝트 평가자나 데이터셋 평가자도 사용하지 않는 LLM 평가자나 코드 평가자를 삭제합니다. 사용 중인 평가자는 `409`를 반환합니다.
- 코드 평가자는 버전과 함께 삭제됩니다. LLM 평가자는 버전을 고정하는 태그와 함께 삭제됩니다. 프롬프트는 남으며, 평가자가 프롬프트를 사용하는 동안 `deletePrompt`는 `409`를 반환합니다.
- 내장 평가자는 `422`를 반환합니다. 없는 평가자는 무시됩니다.

## 데이터셋 평가자 추가하기

데이터셋 평가자를 만들어도 실험은 실행되지 않습니다.

```ts
import { createDatasetEvaluator } from "@arizeai/phoenix-client/evaluators";

const datasetEvaluator = await createDatasetEvaluator({
  dataset: { datasetName: "support-agent-regression" },
  name: "response-length",
  evaluatorId: "<code-evaluator-id>",
  inputMapping: { literal_mapping: {}, path_mapping: { output: "output" } },
});
```

- `datasetName`, `datasetId`, 또는 이름이나 ID를 받는 `dataset`으로 데이터셋을 선택하세요.
- `evaluatorId`는 LLM, 코드, 내장, 결정 평가자입니다.
- `inputMapping`은 필수입니다.
- 데이터셋이 이미 사용하는 이름은 `already_exists`와 함께 `409`를 반환합니다.

## 데이터셋 평가자 설정 재정의하기

데이터셋 평가자의 `description`과 `outputConfigs`는 평가자의 값을 재정의합니다. 생성할 때 이를 생략하거나 업데이트에서 `description` 또는 `output_configs`를 `null`로 설정하면 데이터셋 평가자는 평가자의 값을 사용합니다. 그러면 이후 그 값의 변경도 따라갑니다.

```ts
import { updateDatasetEvaluator } from "@arizeai/phoenix-client/evaluators";

await updateDatasetEvaluator({
  datasetEvaluatorId: "<dataset-evaluator-id>",
  patch: {
    output_configs: [
      { type: "CONTINUOUS", name: "score", optimization_direction: "MAXIMIZE" },
    ],
  },
});

// Remove the override and use the outputs of the evaluator again
await updateDatasetEvaluator({
  datasetEvaluatorId: "<dataset-evaluator-id>",
  patch: { output_configs: null },
});
```

- `output_configs` 재정의에는 출력이 하나 이상 필요합니다. `[]`는 `422`를 반환합니다.
- LLM 평가자의 경우 출력 재정의는 범주형이어야 합니다. 출력이나 설명 재정의가 프롬프트와 맞는지는 아무것도 확인하지 않습니다.
- `getDatasetEvaluator`와 `getDatasetEvaluators`는 재정의 값을 반환합니다. `null`은 데이터셋 평가자가 평가자의 값을 사용한다는 뜻입니다.

## 데이터셋 평가자 삭제하기

```ts
import {
  deleteDatasetEvaluator,
  deleteDatasetEvaluators,
} from "@arizeai/phoenix-client/evaluators";

await deleteDatasetEvaluator({ datasetEvaluatorId: "<dataset-evaluator-id>" });

await deleteDatasetEvaluators({
  dataset: { datasetName: "support-agent-regression" },
  datasetEvaluatorIds: ["<second-dataset-evaluator-id>", "<third-dataset-evaluator-id>"],
});
```

- 데이터셋 평가자를 삭제하면 그 트레이스도 삭제됩니다. 평가자와 프롬프트는 남습니다.
- `deleteDatasetEvaluators`는 한 데이터셋의 데이터셋 평가자를 최대 1,000개까지 하나의 트랜잭션에서 삭제합니다. 모두 삭제하거나 하나도 삭제하지 않습니다.
- 없는 ID는 무시됩니다. 다른 데이터셋의 ID나 데이터셋 평가자가 아닌 ID가 있으면 요청 전체가 실패합니다.

## 프로젝트 평가자 추가하기

```ts
import { createProjectEvaluator } from "@arizeai/phoenix-client/evaluators";

// Evaluate a quarter of the agent's replies as they arrive
await createProjectEvaluator({
  project: { projectName: "support-agent" },
  name: "cites-policy",
  evaluationTarget: "SPAN",
  samplingRate: 0.25,
  evaluatorId: "<llm-evaluator-id>",
  filterCondition: "span_kind == 'AGENT'",
});

// Evaluate each trace 10 minutes after its last span
await createProjectEvaluator({
  project: { projectName: "support-agent" },
  name: "response-length",
  evaluationTarget: "TRACE",
  samplingRate: 1,
  evaluatorId: "<code-evaluator-id>",
  evaluationDelaySeconds: 600,
});
```

| 매개변수 | 값 | 기본값 |
|---|---|---|
| `project` | `{ projectName }`, `{ projectId }`, 또는 이름이나 ID를 받는 `{ project }`. | 필수 |
| `name` | 소문자, 숫자, `-`, `_`. 문자나 숫자로 시작하고 끝나며 프로젝트 안에서 고유합니다. 주석의 이름이기도 합니다. | 필수 |
| `evaluatorId` | LLM, 코드, 결정 평가자. | 필수 |
| `evaluationTarget` | `SPAN`, `TRACE`, `SESSION` 중 하나. 나중에 변경할 수 없습니다. | 필수 |
| `samplingRate` | 0~1. | 필수 |
| `filterCondition` | 대상에 대한 [필터 표현식](../../../../tracing/how-to-tracing/filter-expressions.md). 컴파일되지 않는 필터는 `422`를 반환합니다. | 비어 있음. 모든 데이터를 선택합니다 |
| `evaluationDelaySeconds` | `TRACE`와 `SESSION` 전용. 10 이상. `SPAN` 대상에서는 지연을 지정하면 `422`를 반환하며, 응답에는 `evaluation_delay_seconds`가 `0`으로 표시됩니다. | 300 |
| `inputMapping` | 평가자의 각 입력에 대한 경로 또는 고정값. | 평가자의 매핑 |
| `enabled` | `false`이면 프로젝트 평가자를 꺼진 상태로 만듭니다. | `true` |
| `tracingEnabled` | `false`이면 주석만 저장합니다. 그러면 Phoenix는 비용이나 평가 시간을 측정하지 않습니다. | `true` |

- UI에서 새 스팬 평가자는 `parent_id is None` 필터로 시작합니다. 여기서는 설정하지 않으면 필터가 비어 있으므로 스팬 평가자가 모든 스팬을 평가합니다.
- LLM 평가자에는 자체 매핑이 없습니다. `{{output}}`이나 `{{metadata.turns}}`처럼 `input`, `output`, `metadata` 아래의 프롬프트 변수는 해당 경로를 읽습니다. 다른 변수는 `inputMapping`으로 매핑하세요.
- 프로젝트가 이미 사용하는 이름은 `already_exists`와 함께 `409`를 반환합니다.
- UI에서 각 설정의 이름은 [설정](../../../../evaluation/project-evaluators/reference.md#settings)을 참고하세요.
- 클라이언트는 프로젝트 평가자의 상태나 대기열을 반환하지 않습니다. 프로젝트의 **Evaluators** 탭에서 확인하세요. [프로젝트 평가자 모니터링하기](../../../../evaluation/project-evaluators/monitor.md)를 참고하세요.

## 프로젝트 평가자 업데이트와 삭제

```ts
import {
  deleteProjectEvaluators,
  updateProjectEvaluator,
} from "@arizeai/phoenix-client/evaluators";

// Turn the project evaluator off without deleting it
await updateProjectEvaluator({
  projectEvaluatorId: "<project-evaluator-id>",
  patch: { enabled: false },
});

await deleteProjectEvaluators({
  project: { projectName: "support-agent" },
  projectEvaluatorIds: ["<project-evaluator-id>"],
});
```

- `enabled: false`는 프로젝트 평가자를 끄고 대기 중인 평가를 제거합니다. [평가자 변경](../../../../evaluation/project-evaluators/reference.md#changes-to-an-evaluator)을 참고하세요.
- `input_mapping: null`은 프로젝트 평가자의 매핑을 제거하므로 평가자의 매핑이 적용됩니다.
- `evaluation_delay_seconds: null`은 기본 지연인 300초로 되돌립니다.
- `filter_condition: ""`은 필터를 지웁니다. `null`은 `422`를 반환합니다.
- `deleteProjectEvaluator`는 프로젝트 평가자 하나와 그 트레이스를 삭제합니다. `deleteProjectEvaluators`는 `deleteDatasetEvaluators`와 같은 규칙으로 한 프로젝트의 프로젝트 평가자를 최대 1,000개까지 삭제합니다.
- 평가자, 프롬프트, 주석은 남습니다.
