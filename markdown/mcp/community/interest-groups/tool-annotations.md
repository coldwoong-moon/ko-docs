<!-- 원문: https://modelcontextprotocol.io/community/interest-groups/tool-annotations | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 도구 어노테이션 헌장

MCP 도구 어노테이션 관심 그룹의 헌장입니다.

## 그룹 유형

**관심 그룹**

## 사명

도구 어노테이션 관심 그룹은 MCP 생태계 전반에서 안전하고 사용하기 좋은 에이전트 시스템을 가능하게 하는 데 도구 어노테이션이 하는 역할을 탐구합니다. 현재 여섯 개의 독립적인 SEP가 어노테이션 변경을 제안하고 있습니다. 각각 실제 문제를 해결하지만, 전담 그룹이 제공할 수 있는 일관되고 전체를 아우르는 관점은 부족합니다. 이 관심 그룹은 서버와 클라이언트 작성자에게서 사용 사례를 모으고, 기존 어노테이션과 제안된 어노테이션을 평가하며, 런타임 어노테이션, 도구 응답 어노테이션, 그 밖의 확장이 프로토콜에 속하는지를 포함해 어노테이션 모델의 장기적인 미래를 검토합니다.

## 범위

### 범위에 포함되는 것

- **기존 어노테이션 평가**: 현재의 도구 어노테이션 집합(`readOnlyHint`, `destructiveHint`, `idempotentHint`, `openWorldHint`)이 서버와 클라이언트 작성자에게 충분한지 평가합니다.
- **제안된 어노테이션 토론**: 새로운 도구 어노테이션이나 수정된 도구 어노테이션(신뢰/민감도, 주체성, 모델 선호도 등)을 제안하는 SEP를 검토하고 피드백을 제공합니다.
- **어노테이션 모델의 미래**: 런타임 어노테이션, 도구 응답 어노테이션, 어노테이션 시스템의 구조 변경을 프로토콜에 추가할 가치가 있는지 탐구합니다.
- **사용 사례 수집**: 어노테이션에 관한 결정이 실질적인 필요에 근거하도록 서버 작성자, 클라이언트 작성자, 호스트 애플리케이션에서 실제 사용 사례를 모읍니다.
- **문제 기술과 권고**: 어노테이션의 설계, 일관성, 우선순위에 관해 워킹 그룹이나 SEP 작성자를 위한 권고를 작성합니다.

### 범위에 포함되지 않는 것

- **구속력 있는 명세 변경**: 이 관심 그룹은 구속력 있는 결정이 아니라 권고를 만듭니다. 명세 변경은 SEP 절차를 통해 이루어집니다.
- **구현 작업**: SDK 기능이나 참조 구현 만들기([실험용 저장소](https://github.com/modelcontextprotocol/experimental-ext-tool-annotations)에서 탐구할 수는 있지만 이 관심 그룹의 주된 목적은 아닙니다)
- **어노테이션과 무관한 도구 변경**: 어노테이션과 관련 없는 도구의 탐색, 호출, 수명 주기 변경
- **리소스 어노테이션**: 관련은 있지만, 리소스 수준의 어노테이션 작업은 도구 어노테이션 설계와 직접 맞닿지 않는 한 별도로 추적합니다.

### 관련 그룹

- **보안 관심 그룹**: 신뢰 및 민감도 어노테이션([SEP-1913](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/1913))은 두 그룹의 관심사에 걸쳐 있습니다.
- **[Skills Over MCP 워킹 그룹](../working-groups/skills-over-mcp.md)**: 스킬 수준의 메타데이터는 탐색과 필터링에서 도구 어노테이션과 상호작용할 수 있습니다.

## 리더십

| 역할        | 이름           | 소속 | GitHub                                               | 임기    |
| ----------- | -------------- | ------------ | ---------------------------------------------------- | ------- |
| 진행자 | Sam Morrow     | GitHub       | [@SamMorrowDrums](https://github.com/SamMorrowDrums) | 최초 |
| 진행자 | Robert Reichel | OpenAI       | [@rreichel3](https://github.com/rreichel3)           | 최초 |

## 구성원

| 이름                    | 소속 | GitHub                                               | Discord  | 수준       |
| ----------------------- | ------------ | ---------------------------------------------------- | -------- | ----------- |
| Sam Morrow              | GitHub       | [@SamMorrowDrums](https://github.com/SamMorrowDrums) |          | 진행자 |
| Robert Reichel          | OpenAI       | [@rreichel3](https://github.com/rreichel3)           |          | 진행자 |
| Matt Carey              | Anthropic    | [@mattzcarey](https://github.com/mattzcarey)         |          | 참여자 |
| Kapil Sharma            | Microsoft    | [@kapil8811](https://github.com/kapil8811)           |          | 참여자 |
| Connor Peet             | Microsoft    | [@connor4312](https://github.com/connor4312)         |          | 참여자 |
| Ola Hungerford          | Nordstrom    | [@olaservo](https://github.com/olaservo)             |          | 참여자 |
| Gökhan Arkan            | GitHub       | [@gokhanarkan](https://github.com/gokhanarkan)       |          | 참여자 |
| Joanna Krzek-Lubowiecka | GitHub       | [@joannakl](https://github.com/joannakl)             |          | 참여자 |
| Maxi Boch               | 독립  | [@maxiboch](https://github.com/maxiboch)             | maxiboch | 참여자 |

## 운영

| 회의 | 빈도 | 시간 | 목적 |
| --- | --- | --- | --- |
| 토론 | 미정 | 미정 | 사용 사례 공유, 어노테이션 검토, 공개 Q&A |

Discord: [#tool-annotations-ig](https://discord.com/channels/1358869848138059966/1482836798517543073)

## 토론 주제

다음 SEP와 주제는 이 관심 그룹의 초기 토론 의제를 이룹니다. 이 목록이 전부는 아니며, 그룹이 새로운 관심 영역을 찾아냄에 따라 바뀔 것입니다.

### 토론 중인 활성 SEP

| SEP | 제목 | 상태 | 작성자 |
| --- | --- | --- | --- |
| [SEP-1862](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/1862) | 도구 해석(사전 점검) | 초안 | [@SamMorrowDrums](https://github.com/SamMorrowDrums) |
| [SEP-1913](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/1913) | 신뢰 및 민감도 어노테이션 | 초안 | [@SamMorrowDrums](https://github.com/SamMorrowDrums), [@rreichel3](https://github.com/rreichel3) |
| [SEP-1984](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/1984) | 포괄적인 도구 어노테이션 | 초안 | [@sambhav](https://github.com/sambhav) |
| [SEP-2417](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2417) | 도구를 위한 모델 선호도 | 초안 | [@ProductOfAmerica](https://github.com/ProductOfAmerica) |

### 미해결 질문

- 런타임 어노테이션(호출마다 달라지는 어노테이션)을 프로토콜에 추가해야 하는가?
- 추가적인 정적 어노테이션을 표준화할 가치가 있는가? 서버와 클라이언트 작성자 모두에게 유용한 것은 무엇인가?
- 도구 *응답* 어노테이션을 프로토콜에 추가해야 하는가?
- 어노테이션은 신뢰, 보안, 사람 개입(human-in-the-loop) 요구 사항과 어떻게 상호작용해야 하는가?
- 적절한 세분성의 수준은 어느 정도인가? 잘 정의된 소수의 힌트인가, 더 풍부하고 확장 가능한 어휘인가?

## 리소스

- [위험 어휘로서의 도구 어노테이션](https://blog.modelcontextprotocol.io/posts/2026-03-16-tool-annotations/): 이 작업의 동기를 설명하는 블로그 글
- [실험용 저장소](https://github.com/modelcontextprotocol/experimental-ext-tool-annotations): 도구 어노테이션 관심 그룹의 저장소

## 변경 이력

| 날짜 | 변경 사항 |
| --- | --- |
| 2026-04-20 | 최초 헌장 |
