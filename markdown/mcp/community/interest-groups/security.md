<!-- 원문: https://modelcontextprotocol.io/community/interest-groups/security | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 보안 헌장

MCP 보안 관심 그룹의 헌장입니다.

## 그룹 유형

**관심 그룹**

## 사명

보안 관심 그룹은 MCP 고유의 보안 주제를 가장 먼저 다루는 곳입니다. 들어오는 위협, 보안 관련 제안, 공개(disclosure) 관련 질문을 심사한 뒤, 검증된 작업을 이를 담당하는 워킹 그룹이나 [SEP](../sep-guidelines.md)로 전달합니다.

## 범위

### 범위에 포함되는 것

- **분류와 전달**: Discord나 GitHub에서 제기된 보안 주제를 접수해 담당 그룹(인가 관심 그룹, 트랜스포트 워킹 그룹, 레지스트리 워킹 그룹, 도구 어노테이션 관심 그룹, SDK 메인테이너)에 넘깁니다.
- **위협 모델링**: 입장 심사(admission)와 신원, 호출자 거버넌스, 런타임 동작, 가로채기와 시행, 감사 가능성에 걸친 MCP 공격 표면에 대해 공유되고 계층화된 관점을 만들고 유지하여, 개별 제안에 공통의 기준 틀을 제공합니다.
- **서버 신원, 증명, 입장 심사**: 클라이언트가 서버에 요청을 보내기 전에 그 서버가 스스로 주장하는 대로의 서버임을 확립하기 위한 요구 사항. 서명된 어설션, 신뢰 루트, 프로토콜 수준 검증과 레지스트리 수준 검증의 경계를 포함합니다.
- **공급망과 출처**: 로컬에서 실행되는 서버 바이너리와 패키지의 무결성(타이포스쿼팅, 고정하지 않은 의존성, 서명되지 않은 산출물)과, 클라이언트가 자신이 실행하는 것을 검증하는 방법
- **런타임 드리프트와 심사 이후의 변경**: 서버가 승인된 뒤에 일어난 도구, 스키마, 동작 변경의 취급, 그리고 그러한 변경이 버전 관리의 문제인지, 재승인 대상인지, 보안 이벤트인지
- **감사 가능성과 관측 가능성**: 규정 준수와 사고 검토를 위해, 도구 호출이 무엇을 어떤 권한으로 했는지에 대한 변조 감지 가능한 기록의 요구 사항
- **트랜스포트 인접 보안**: HTTP 인가 명세가 적용되지 않는 stdio와 그 밖의 비HTTP 트랜스포트의 비밀 정보 처리, 프로세스 격리, 인증되지 않은 노출 영역
- **보안 모범 사례 문서**: MCP 고유의 내용에 관해 OWASP GenAI, CoSAI 같은 외부 기구와 연락하는 것을 포함해 [보안 모범 사례](../../docs/2026-07-28/tutorials/security/security_best_practices.md) 지침의 항목을 작성하고 검토합니다.
- **취약점 공개 전달**: MCP 저장소에 비공개 보안 권고를 제출했으며 알맞은 메인테이너에게 연락하는 데 도움이 필요한 신고자에게 알려진 연락 창구를 제공합니다.

### 범위에 포함되지 않는 것

- **인가 프로토콜의 메커니즘**: OAuth 흐름, 스코프, 클라이언트 등록, 토큰 처리는 [인가 관심 그룹](auth.md)과 그로부터 생겨난 워킹 그룹에 속합니다.
- **전송 구간 보안**: TLS, mTLS, 인증서 처리는 트랜스포트 워킹 그룹에 속합니다.
- **도구 어노테이션 설계**: 어노테이션 모델 자체는 [도구 어노테이션 관심 그룹](tool-annotations.md)에 속합니다. 이 그룹은 보안 요구 사항을 의견으로 제공합니다.
- **레지스트리 서비스 운영**: 호스팅되는 레지스트리 서비스의 운영과 보안은 [레지스트리 워킹 그룹](../working-groups/registry.md)에 속합니다. 이 그룹은 출처와 게시에 관한 위협 의견을 제공합니다.
- **제품별 보안 강화 안내서**: 개별 호스트 애플리케이션이나 클라우드 플랫폼의 단계별 구성은 프로토콜 작업이 아니라 해당 제품의 문서에 해당합니다.
- **경쟁상 민감하거나 공개되지 않은 사업 정보**: [MCP 반독점 정책](../antitrust.md)에 따릅니다.

### 관련 그룹

- **[인가 관심 그룹](auth.md)**: 메타데이터 디스커버리에서의 토큰 혼동, 대상 불일치, SSRF는 두 그룹의 경계에 있습니다.
- **[도구 어노테이션 관심 그룹](tool-annotations.md)**: 신뢰 및 민감도 어노테이션([SEP-1913](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/1913))은 두 그룹에 걸쳐 있습니다.
- **[인터셉터 워킹 그룹](../working-groups/interceptors.md)**: 인터셉터는 이곳에서 드러난 런타임 보안 결정을 시행하는 주된 지점입니다.
- **[서버 카드 워킹 그룹](../working-groups/server-card.md) / [레지스트리 워킹 그룹](../working-groups/registry.md)**: 서버의 신원, 출처, 디스커버리 메타데이터는 입장 심사 및 공급망 관련 우려와 맞닿아 있습니다.
- **[트랜스포트 워킹 그룹](../working-groups/transports.md)**: stdio 프로세스 격리와 인증되지 않은 메서드 노출 영역
- **SDK 메인테이너**: SDK 보안 권고의 조율된 처리와 SDK 전반의 보안 기본값

## 리더십

| 역할        | 이름           | 소속 | GitHub                                     | 임기    |
| ----------- | -------------- | ------------ | ------------------------------------------ | ------- |
| 진행자 | Den Delimarsky | Anthropic    | [@localden](https://github.com/localden)   | 최초 |
| 진행자 | Paul Carleton  | Anthropic    | [@pcarleton](https://github.com/pcarleton) | 최초 |

## 구성원

| 이름                     | 소속 | GitHub                                               | Discord          | 수준       |
| ------------------------ | ------------ | ---------------------------------------------------- | ---------------- | ----------- |
| Sam Morrow               | GitHub       | [@SamMorrowDrums](https://github.com/SamMorrowDrums) | `sammorrowdrums` | 참여자 |
| Ola Hungerford           | Nordstrom    | [@olaservo](https://github.com/olaservo)             | `olaservo`       | 참여자 |
| Peder Holdgaard Pedersen | Saxo Bank    | [@PederHP](https://github.com/PederHP)               | `pederhp`        | 참여자 |
| Stefano Ortolani         | Broadcom     | [@ostefano](https://github.com/ostefano)             | `ostefano.`      | 참여자 |

누구나 참여할 수 있습니다. [MCP Contributors Discord](../communication.md#discord)의 `#security-ig` 채널에 들어오세요. 통화 사이에는 채널에서 비동기로 토론이 이루어지며, 매월 통화의 의제도 그곳에서 모읍니다. 이 그룹은 지켜보기만 하기보다 제안에 적극적으로 관여하고 작업을 진척시키는 데 도움을 줄 기여자를 찾고 있습니다.

## 운영

| 회의 | 빈도 | 시간 | 목적 |
| --- | --- | --- | --- |
| 포럼 통화 | 매월 | 45분 | 게시된 의제에 있는 주제의 분류와 전달, 워킹 그룹 제안의 범위 설정 |
| 다이제스트 | 매월 | 해당 없음 | 전달한 항목, 미해결 주제, 권고의 요약 |

진행자는 매월 통화에 앞서 `#security-ig`에 의제 요청을 게시하며, 누구나 주제를 추가할 수 있습니다.

Discord: [#security-ig](https://discord.com/channels/1358869848138059966/1379811011669921883)

회의록은 GitHub Discussions의 [Meeting Notes - Security IG](https://github.com/modelcontextprotocol/modelcontextprotocol/discussions/categories/meeting-notes-security-ig) 카테고리에 게시합니다.

## 토론 주제

다음 항목은 이 관심 그룹의 현재 토론 의제를 이룹니다. 이 목록이 전부는 아니며, 그룹이 새로운 관심 영역을 찾아냄에 따라 바뀔 것입니다.

| 항목 | 이름 | 상태 | 주도자 |
| ---- | --- | --- | --- |
| — | SDK 취약점 공개 | 진행 중 | 진행자 |
| — | 런타임 드리프트: 승인 이후의 `list_changed` 의미 체계 | 미해결 | — |
| — | 공급망 무결성: 프로토콜, 레지스트리, 또는 동반 표준 | 미해결 | — |
| — | 여러 서버에 걸친 도구 신원 | 미해결 | — |
| — | 지원 기능 선언: 힌트인가 계약인가([도구 어노테이션 관심 그룹](tool-annotations.md)과 공동) | 미해결 | — |

## 변경 이력

| 날짜 | 변경 사항 |
| --- | --- |
| 2026-08-26 | 전달 역할을 하는 그룹으로 재구성, 격주 오피스 아워를 의제 중심의 월례 통화와 다이제스트로 대체(코어 메인테이너 회의, [토론 #3316](https://github.com/modelcontextprotocol/modelcontextprotocol/discussions/3316)) |
| 2026-06-13 | 최초 헌장 |
