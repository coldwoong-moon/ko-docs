<!-- 원문: https://modelcontextprotocol.io/seps/1613-establish-json-schema-2020-12-as-default-dialect-f | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# SEP-1613: JSON Schema 2020-12를 MCP의 기본 방언으로 확립

JSON Schema 2020-12를 MCP의 기본 방언으로 확립

Final

Standards Track

!!! note "Note"

    이 SEP는 Final 상태에 도달했으며, 승인된 설계의 역사적 기록으로 보존됩니다. 확정 이후 프로토콜에 이루어진 변경은 여기에 반영되지 않습니다. 권위 있는 요구 사항은 [현재 명세](../specification/2026-07-28/index.md)와 그 변경 로그를 참고하세요.

| 항목 | 값 |
| --- | --- |
| **SEP** | 1613 |
| **제목** | JSON Schema 2020-12를 MCP의 기본 방언으로 확립 |
| **상태** | Final |
| **유형** | Standards Track |
| **작성일** | 2025-10-06 |
| **작성자** | Ola Hungerford |
| **후원자** | 없음 |
| **PR** | [#1613](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/1613) |

---

## 초록

이 SEP은 JSON Schema 2020-12를 MCP 메시지에 포함된 스키마(도구의 `inputSchema`/`outputSchema`와 사용자 입력 요청의 `requestedSchema` 필드)의 기본 방언(dialect)으로 확립합니다. 스키마는 `$schema` 필드로 다른 방언을 명시적으로 선언할 수 있습니다. 이는 구현 간의 호환성 문제를 일으켜 온 모호함을 해소합니다.

## 동기

MCP 명세는 포함된 스키마에 어떤 JSON Schema 버전을 사용해야 하는지 명시하지 않습니다. 이로 인해 다음과 같은 문제가 생겼습니다.

- 서로 다른 버전을 가정하는 클라이언트와 서버 사이의 검증 실패
- SDK 생태계 전반의 구현 차이
- 버전을 임의로 선택해야 하는 개발자의 불확실성

커뮤니티 논의(GitHub Discussion #366, PR #655)에 따르면 구현은 draft-07과 2020-12로 나뉘어 있었으며, 여러 메인테이너와 커뮤니티 구성원이 2020-12를 기본값으로 강하게 선호했습니다.

## 명세

### 1. 기본 방언

MCP 메시지에 포함된 JSON 스키마에 `$schema` 필드가 없으면 그 스키마는 반드시 [JSON Schema 2020-12](https://json-schema.org/draft/2020-12/schema)를 따라야 합니다(**MUST**).

### 2. 명시적 방언 선언

스키마는 다른 방언을 선언하기 위해 명시적인 `$schema` 필드를 포함할 수 있습니다(**MAY**).

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "name": { "type": "string" }
  }
}
```

### 3. 스키마 검증 요구 사항

- 스키마는 반드시 선언된 방언 또는 기본 방언에 따라 유효해야 합니다(**MUST**).
- `inputSchema` 필드는 `null`이어서는 안 됩니다(**MUST NOT**).

**매개변수가 없는 도구에는** 다음과 같은 유효한 방식 중 하나를 사용하세요.

- `true` - 모든 입력을 받습니다(가장 허용적).
- `{}` - `true`와 동등하며 모든 입력을 받습니다.
- `{ "type": "object" }` - 어떤 프로퍼티든 가진 모든 객체를 받습니다.
- `{ "type": "object", "additionalProperties": false }` - 빈 객체 `{}`만 받습니다.

매개변수가 없는 도구의 **예**는 다음과 같습니다.

```json
{
  "name": "get_current_time",
  "description": "Returns the current server time",
  "inputSchema": {
    "type": "object",
    "additionalProperties": false
  }
}
```

### 4. 적용 범위

이 명세는 다음에 적용됩니다.

- `tools/list` 응답: `inputSchema`와 `outputSchema`
- `prompts/elicit` 요청: `requestedSchema`
- JSON Schema 정의를 포함하는 향후 MCP 기능

### 5. 구현 요구 사항

**서버는 반드시 다음을 해야 합니다(MUST).**

- 기본적으로 2020-12를 따르는 스키마를 생성합니다.
- 기본이 아닌 방언을 사용할 때는 명시적인 `$schema`를 포함합니다.

**클라이언트는 반드시 다음을 해야 합니다(MUST).**

- 선언된 방언 또는 기본 방언에 따라 스키마를 검증합니다.
- 최소한 JSON Schema 2020-12를 지원합니다.

## 근거

### 왜 2020-12인가?

1. **생태계 일치**: Python SDK(Pydantic을 통해)와 Go SDK 구현이 2020-12를 선호하거나 사용합니다.
2. **현대적인 기능**: 검증 기능과 합성 지원이 더 좋습니다.
3. **커뮤니티의 선호**: PR #655 논의에서 여러 메인테이너와 커뮤니티 구성원이 draft-07보다 2020-12를 지지했습니다.
4. **현재 표준**: 2025년 기준으로 2020-12가 안정 버전입니다.

### 왜 명시적 선언을 허용하는가?

- 기존 스키마의 마이그레이션 경로를 지원합니다.
- 프로토콜 변경 없이 유연성을 제공합니다.
- JSON Schema 모범 사례를 따릅니다.

### 검토한 대안

- **Draft-07을 기본값으로**: 커뮤니티 의견을 받은 뒤 기각했습니다. 기능이 더 적은 오래된 버전입니다.
- **기본값 없음**: 불필요하게 장황하여 기각했습니다. 상용구가 늘어납니다.
- **동등한 여러 버전**: 기각했습니다. 예측 불가능성과 파편화를 만듭니다.

## 하위 호환성

이는 기술적으로 **명확화**이며 호환성을 깨는 변경이 아닙니다.

- `$schema`가 없는 기존 스키마는 2020-12를 기본값으로 합니다.
- 서버는 전환 중에 명시적인 `$schema`를 추가할 수 있습니다.
- 기본적인 스키마(type, properties, required)는 여러 버전에서 동작합니다.

**기본적으로 draft-07을 가정하는 스키마에는 마이그레이션이 필요할 수 있습니다.**

- `dependencies`를 사용하는 스키마(→ `dependentSchemas` + `dependentRequired`)
- 위치 기반 배열 검증(→ `prefixItems`)

**마이그레이션 전략:** 전환 중에는 명시적으로 `$schema: "http://json-schema.org/draft-07/schema#"`를 추가한 다음, 2020-12 기능으로 업데이트합니다.

## 참조 구현

### SDK 구현

**Python SDK** - 이미 호환됨:

- 스키마 생성에 Pydantic을 사용합니다.
- Pydantic은 `.model_json_schema()`를 통해 2020-12를 기본값으로 사용합니다.

**Go SDK** - 2020-12를 구현함:

- 명시적인 2020-12 구현이 완료되었습니다.
- PR #655 논의에서 @samthanawalla가 확인했습니다.

**그 밖의 SDK:**

- 업데이트가 필요할 수 있지만, 다른 예에 비추어 보면 이를 지원하는 간단하거나 바로 사용할 수 있는 방법이 있을 것입니다. 여기에 예를 더 추가하거나, 승인 후 이에 대한 후속 이슈를 만들 수 있습니다.

## 보안 영향

2020-12를 기본 방언으로 확립하는 데 따른 구체적인 보안 영향은 확인되지 않았습니다. 이 명확화는 구현 간의 검증 불일치로 이어질 수 있는 모호함을 줄이며, 이는 예측 가능성 향상을 통한 작은 보안 개선입니다.

다른 의존성과 마찬가지로, 구현은 잘 유지 관리되는 JSON Schema 검증기 라이브러리를 사용하고 최신 상태로 유지해야 합니다.

## 관련 작업

### [SEP-1330: 사용자 입력 요청 열거형 스키마 개선](https://github.com/modelcontextprotocol/modelcontextprotocol/issues/1330)

**SEP-1330**은 비표준 `enumNames` 프로퍼티를 사용 중단하고 JSON Schema 2020-12를 준수하는 패턴을 사용할 것을 제안합니다. 이 작업은 2020-12를 기본 방언으로 확립함으로써 직접적으로 가능해집니다.

**구현 고려 사항:**  
SEP-1330 논의에서 언급되었듯이, `oneOf`와 `anyOf` 같은 고급 JSON Schema 기능의 파싱 복잡성에 대한 우려가 일부 있습니다. 그러나 이 기능들은 JSON Schema 표준의 일부이며 성숙한 검증기 라이브러리에서 잘 지원됩니다. 구현은 충분히 테스트된 JSON Schema 검증 라이브러리를 사용하여 표준 준수와 파싱 요구 사이의 균형을 맞출 수 있습니다.

### [SEP-834: 완전한 JSON Schema 2020-12 지원](https://github.com/modelcontextprotocol/modelcontextprotocol/issues/834)

이 SEP은 기반(기본 방언)을 확립하고, SEP-834는 2020-12 기능에 대한 포괄적인 지원을 다룹니다.

## 미해결 질문

명세 자체의 스키마는 `draft-07`을 참조하며, 이를 생성하는 데 사용하는 `typescript-json-schema` 패키지는 draft-07만 지원합니다.

선택지:

1. 생성 후 2020-12로 패치하도록 스키마 생성 스크립트를 업데이트합니다(현재 PR에서 제가 한 방식입니다).
2. 2020-12를 지원하는 다른 스키마 생성기로 전환합니다.
3. 명세와 실제로 충돌하지는 않으므로 그대로 둡니다?

개인적으로는 단기적으로 (1)을, 그다음 후속 작업으로 (2)를 선호합니다.
