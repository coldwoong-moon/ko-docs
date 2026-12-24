<!-- 원문: https://docs.docker.com/ai/docker-agent/configuration/flavors/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Flavor

_하나의 에이전트 파일에 이름 있는 변형을 담아 배포하고, 실행 시점에 YAML 패치로 활성화합니다._

## 개요

flavor는 에이전트 파일 자체의 최상위 `flavors` 섹션에 선언하는 이름 있는 YAML 패치입니다. flavor를 활성화하면 구성이 파싱되기 전에 문서의 나머지 부분 위에 패치가 적용됩니다. 따라서 전체 구성을 복제하지 않고도 하나의 파일에 여러 변형을 담을 수 있습니다. 예를 들어 로컬 실행용 저렴한 모델, CI용 추가 도구, 디버깅용으로 더 자세한 지시문을 둘 수 있습니다.

```yaml
agents:
  root:
    model: claude
    instruction: You are a helpful assistant.

models:
  claude:
    provider: anthropic
    model: claude-sonnet-5

flavors:
  cheap:
    models:
      claude:
        model: claude-haiku-4-5
```

반복 지정할 수 있는 `--flavor` 플래그로 flavor를 활성화합니다.

```bash
$ docker agent run agent.yaml --flavor cheap
```

이 플래그는 에이전트를 실행하는 모든 명령(`run`, `chat`, `eval`, `serve api`, `serve a2a`, `serve mcp`)에서 동작하며, 순서가 중요합니다. 패치는 flavor를 요청한 순서대로 각각 이전 결과 위에 적용됩니다.

```bash
$ docker agent run agent.yaml --flavor cheap --flavor verbose
```

파일에 정의되지 않은 flavor는 무시되므로(디버그 로그는 남습니다), 여러 에이전트에 걸쳐 같은 flavor 집합을 활성화해도 각 파일은 자신이 선언한 이름에만 반응합니다. OCI 또는 URL 참조에서 로드된 외부 하위 에이전트에도 활성화된 flavor가 똑같이 전달됩니다.

## 병합 의미 체계

패치는 [JSON Merge Patch](https://www.rfc-editor.org/rfc/rfc7386) 의미 체계를 따르며, 배열에 대한 두 가지 확장이 있습니다.

| 패치 값 | 효과 |
| --- | --- |
| 객체 | 기존 객체에 재귀적으로 병합됩니다. |
| 스칼라 또는 배열 | 기존 값을 대체합니다. |
| `null` | 키를 삭제합니다. |
| `+`로 끝나는 키 | 기존 배열에 항목을 추가합니다(스칼라는 먼저 요소가 하나인 배열로 승격됩니다). |
| `-`로 끝나는 키 | 배열이나 객체에서 일치하는 항목을 제거합니다. |

### 병합과 대체

객체 패치는 이름을 지정한 키만 변경하며, 형제 키는 그대로 남습니다.

```yaml
flavors:
  verbose:
    agents:
      root:
        instruction: Explain your reasoning in detail.  # model, tools, ... unchanged
```

### 키 삭제하기

`null`로 설정합니다.

```yaml
flavors:
  no-limit:
    models:
      claude:
        max_tokens: null
```

### 배열에 추가하기

일반 배열은 전체를 대체합니다. 대신 항목을 추가하려면 키에 `+` 접미사를 붙입니다.

```yaml
agents:
  root:
    toolsets:
      - type: think

flavors:
  with-shell:
    agents:
      root:
        toolsets+:
          - type: shell
```

`--flavor with-shell`을 사용하면 루트 에이전트가 `think`와 `shell`을 모두 갖게 됩니다.

### 지시문에 추가하기

에이전트의 `instruction`은 문자열 목록일 수 있으며, 이 경우 빈 줄로 연결됩니다. `+`는 스칼라를 요소가 하나인 배열로 승격하므로, flavor는 시스템 프롬프트를 반복하지 않고도 확장할 수 있습니다.

```yaml
agents:
  root:
    instruction: You are a helpful assistant.

flavors:
  terse:
    agents:
      root:
        instruction+:
          - Answer in one sentence.
```

`--flavor terse`를 사용하면 지시문은 다음과 같이 됩니다.

```text
You are a helpful assistant.

Answer in one sentence.
```

### 항목 제거하기

키에 `-` 접미사를 붙입니다. 패치 값의 각 항목이 제거할 대상을 선택합니다.

- **배열**에서: 스칼라는 값이 같은 요소를 제거하고, 객체는 부분적으로 일치하는 모든 요소를 제거합니다(매처의 모든 키가 일치하는 값으로 존재해야 합니다).
- **객체**에서: 항목은 삭제할 키 이름입니다.

```yaml
flavors:
  slim:
    agents:
      root:
        toolsets-:
          - type: shell   # drop every shell toolset, however configured
        sub_agents-:
          - checker       # drop by value
    models-:
      - spare             # drop the named model definition
```

!!! note "Note"

    `+`와 `-` 접미사는 flavor 패치 안에서 예약되어 있으므로, 패치로는 이 두 문자 중 하나로 끝나는 리터럴 키를 설정할 수 없습니다. 기본 문서는 영향을 받지 않습니다.

## 결과 검사하기

`docker agent debug config`는 런타임이 보는 그대로 구성을 출력합니다. 구성 뒤에 flavor를 전달하면 패치가 적용되고 `flavors` 섹션이 빠진 최종 구성이 출력됩니다.

```bash
$ docker agent debug config agent.yaml cheap with-shell
```

반복 지정할 수 있는 `--flavor` 플래그도 동작하며, 위치 인수로 지정한 flavor와 함께 사용할 수 있습니다(플래그 값이 먼저 적용됩니다).

## HCL

flavor는 [HCL 구성](../hcl/index.md)에서도 레이블이 있는 블록으로 동작합니다. 추가/제거 연산자를 사용하려면 객체 표현식 안에서 어트리뷰트 이름을 따옴표로 묶어야 합니다.

```hcl
flavors "with-shell" {
  agents = {
    root = {
      "toolsets+" = [{ type = "shell" }]
    }
  }
}
```

## 참고

- flavor에는 구성 스키마 버전 13 이상이 필요합니다. 이전 버전은 `flavors` 키를 거부하면서 최상위 `version` 필드를 올리라는 힌트를 표시합니다. `+`로 문자열에 추가하려면(예: `instruction+`) 버전 15가 필요합니다.
- 패치는 유효성 검사 전에 적용되므로, flavor가 적용된 구성은 직접 작성한 구성과 똑같이 검증됩니다.
- `docker agent share push`는 `flavors` 섹션을 포함한 원본 문서를 게시하므로, 푸시된 에이전트를 사용하는 쪽에서도 그 flavor를 활성화할 수 있습니다.
