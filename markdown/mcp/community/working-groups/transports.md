<!-- 원문: https://modelcontextprotocol.io/community/working-groups/transports | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 트랜스포트 헌장

MCP 트랜스포트 워킹 그룹의 헌장입니다.

## 그룹 유형

**워킹 그룹**

## 사명

트랜스포트 워킹 그룹은 로컬 배포와 원격 배포 전반에서 구현이 상호 운용성, 확장성, 신뢰성, 운영 편의성을 유지하도록 MCP 트랜스포트 바인딩과 트랜스포트에 인접한 프로토콜 아키텍처를 발전시킵니다. 이 WG는 트랜스포트 제안, SEP, 구현 근거, 지침을 만듭니다. [워킹 그룹 저장소](https://github.com/modelcontextprotocol/transports-wg)는 이 경계 안에서 WG의 현재 기술적 초점, 제안 전략, 뒷받침하는 세부 내용을 관리합니다.

## 범위

### 범위에 포함되는 것

- **트랜스포트 바인딩**: 프레이밍, 전달, 요청 및 봉투(envelope) 메타데이터, 취소와 종료, 연결 수명 주기, 하위 호환성, 그리고 기존 및 향후 MCP 트랜스포트의 동작. 현재 명세의 [트랜스포트 개요](https://modelcontextprotocol.io/specification/draft/basic/transports)가 트랜스포트 바인딩과 핵심 프로토콜 의미 체계 사이의 경계를 정의합니다.
- **확장성과 신뢰성**: 트랜스포트 수준의 연결 관리, 자원 효율성, 다중화, 부하 분산, 오류 처리, 재연결, 재개, 그리고 바인딩이 제공하는 전달 및 순서 보장.
- **트랜스포트에 인접한 프로토콜 아키텍처**: 요청 연관, 요청별 메타데이터, 무상태 운영, 레거시 초기화 및 트랜스포트 세션 모델로부터의 마이그레이션을 포함하여, 확장 가능하고 상호 운용되는 바인딩에 필요한 프로토콜 전반의 메시지 흐름 문제.
- **트랜스포트 보안**: Origin 유효성 검사, TLS, mTLS, 인증서 처리 등 바인딩과 봉투의 보안 요구 사항. 보안 IG와 조율합니다. 자격 증명의 전달은 인가 IG와 조율합니다.
- **검증과 지침**: 제안을 평가하고 합의된 트랜스포트 동작을 구현자가 채택하도록 돕는 데 필요한 참조 구현, 실험, 구현 근거, 문서. 뒷받침하는 자료는 업스트림 [proposals 디렉터리](https://github.com/modelcontextprotocol/transports-wg/tree/main/proposals)에서 관리합니다. 이 WG는 적합성 테스트 프로젝트에 트랜스포트 시나리오와 요구 사항을 기여하며, 적합성 모음은 그 프로젝트의 메인테이너가 소유합니다.
- **여러 영역에 걸친 조율**: 다른 MCP 그룹이 소유한 작업이 트랜스포트에 미치는 영향. 해당 그룹의 애플리케이션 계층 기능에 대한 소유권은 갖지 않습니다.

업스트림의 [사명 선언문](https://github.com/modelcontextprotocol/transports-wg#mission)은 보조적인 맥락을 제공하지만 이 헌장의 경계를 확장할 수 없습니다.

### 범위에 포함되지 않는 것

- 도구, 리소스, 프롬프트, 태스크, 에이전트, 이벤트 같은 MCP 프리미티브의 애플리케이션 계층 동작. 애플리케이션 상태, 애플리케이션 세션의 의미, 태스크 수명 주기, 이벤트나 구독의 의미 체계가 포함됩니다. 이 WG는 이러한 기능이 바인딩이나 메시지 흐름 동작에 의존하는 부분을 조율합니다.
- 특정 도메인에 한정된 확장과 특정 구현에 한정된 제품 또는 사업상의 관심사.
- 트랜스포트와 관련 없는 SDK API와 구현 세부 사항.
- 인가 프로토콜의 메커니즘, 자격 증명과 토큰의 의미 체계, 애플리케이션 신원, 인가 정책. 이 WG는 합의된 인가 데이터를 바인딩이 어떻게 전달하는지에 대해 관련 그룹과 조율합니다.
- MCP 적합성 모음의 소유. 이 WG는 메인테이너와 조율하여 트랜스포트 요구 사항과 시나리오를 기여합니다.

### 관련 그룹

- **[SDK WG](sdk.md)**: 공식 SDK는 트랜스포트 변경을 구현합니다. 두 그룹은 실현 가능성, 참조 구현, 롤아웃 순서를 조율합니다.
- **[작업 및 이벤트 WG](tasks-events.md)**: 작업 및 이벤트 WG는 Tasks와 지속성 있는 실행을 소유합니다. 두 그룹은 이들이 다중 왕복 요청, 요청 연관, 무상태 운영, 바인딩 동작에 의존하는 부분을 조율합니다. 이벤트 콜백, 구독, 애플리케이션 수준의 전달 의미 체계는 작업 및 이벤트 WG가 소유하고, 바인딩별 전달과 보장은 트랜스포트 WG가 소유합니다.
- **[인가 IG](../interest-groups/auth.md)와 [보안 IG](../interest-groups/security.md)**: 이 그룹들은 자격 증명의 전달과 트랜스포트 와이어 보안을 조율하며, 인가 메커니즘과 더 넓은 보안 요구 사항은 각 IG에 남습니다.

## 리더십

현재 WG 리드는 [Kurtis Van Gent](https://github.com/kurtisvg)입니다.

## 권한과 의사 결정권

| 결정 유형 | 권한 수준 |
| --- | --- |
| 회의 운영과 일정 | WG 리드(자율) |
| WG 내 제안의 우선순위 | WG 리드(자율) |
| SEP 트리아지와 종료(범위 내) | WG 리드(자율, 근거 문서화) |
| 범위 내의 기술 설계 | WG 합의 |
| 명세 변경(추가) | WG 합의 → 코어 메인테이너 승인 |
| 명세 변경(호환성을 깨는/근본적인 변경) | WG 합의 → 코어 메인테이너 승인 + 더 폭넓은 검토 |
| 범위 확장 | 코어 메인테이너 승인 필요 |
| WG 멤버 승인 | WG 멤버 후원자 |

## 구성원

현재 WG 멤버는 업스트림의 [그룹 구성원 명부](https://github.com/modelcontextprotocol/transports-wg/blob/main/GOVERNANCE.md#members)에 나열되어 있습니다.

## 운영

이 WG는 매주 정기 회의를 열며, 현재 시간과 참여 방법은 [meet.modelcontextprotocol.io](https://meet.modelcontextprotocol.io)에 나와 있습니다. 주제는 [MCP Discord](https://discord.gg/modelcontextprotocol)의 `#transports-wg`에서 비동기로 토론합니다.

작업은 문제를 우선하는 흐름을 따릅니다.

1. [워킹 그룹 저장소](https://github.com/modelcontextprotocol/transports-wg)에 핵심 문제 기술서를 작성해 문제와 요구 사항에 대한 WG의 의견을 맞춥니다.
2. 관심 있는 다른 참여자와 함께 해결책을 정의합니다.
3. WG의 피드백을 반영하도록 해결책을 검토하고 반복해서 개선합니다.
4. WG가 의사 결정 절차에 따라 합의에 이르면 [SEP 절차](../sep-guidelines.md)를 통해 해결책을 SEP로 코어 메인테이너에게 제시합니다.

## 리소스

- [modelcontextprotocol/transports-wg](https://github.com/modelcontextprotocol/transports-wg)
    - [제안과 결정 기록](https://github.com/modelcontextprotocol/transports-wg/tree/main/proposals)
    - [회의록](https://github.com/modelcontextprotocol/transports-wg/tree/main/meetings)

## 결과물과 성공 지표

### 진행 중인 작업 항목

[열린 풀 리퀘스트](https://github.com/modelcontextprotocol/transports-wg/pulls)와 [`roadmaps/` 디렉터리](https://github.com/modelcontextprotocol/transports-wg/tree/main/roadmaps)를 참고하세요.

### 성공 기준

- 채택된, 트랜스포트에 구애받지 않는 프로토콜 동작이 모든 트랜스포트에서 일관되게 유지되며, 바인딩별 차이는 명시적이고 구현 근거와 해당하는 적합성 시나리오로 검증됩니다.
- 공식 SDK에 영향을 미치는 트랜스포트 변경은 SDK WG와 조율되고 명확한 구현 지침이 있습니다.
- 결정, 제안 상태, 뒷받침하는 근거가 워킹 그룹 저장소 안에서, 또는 저장소에 걸린 링크를 통해 공개적으로 찾아볼 수 있는 상태로 유지됩니다.

## 변경 이력

| 날짜 | 변경 사항 |
| --- | --- |
| 2026-08-23 | 최초 헌장 |
