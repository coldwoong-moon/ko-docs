<!-- 원문: https://docs.langchain.com/langsmith/python/managed-agents-persistent-agent | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Persistent Agent 템플릿

메모리, 브라우저 사용, 플레이북, 백그라운드 서브에이전트를 갖추고 LangSmith Managed Agents로 만든, 항상 켜져 있는 목표 지향 오픈 소스 에이전트입니다.

[Persistent Agent](https://github.com/langchain-samples/Persistent-Agent)는 LangSmith Managed Agents로 만든, 항상 켜져 있는 오픈 소스 에이전트입니다. 능동적이고 목표 지향적이어서 메모리에 목표를 기록하고, 매시간 하트비트로 상태를 확인하며, 백그라운드에서 작업을 실행해 팀의 일이 막히지 않게 합니다.

!!! note

    LangSmith Managed Agents는 [LangSmith Cloud](cloud.md), [Bring Your Own Cloud (BYOC)](byoc.md), [셀프 호스팅 LangSmith v0.18 이상](managed-agents-deploy.md#select-a-self-hosted-instance)에서 [베타](release-stages.md)로 제공됩니다. BYOC에는 Managed Agents CLI와 SDK v0.10 이상을, 셀프 호스팅에는 v0.11 이상을 사용하세요.

## 하는 일

- **메모리 기반 목표**: 에이전트는 목표를 [메모리](managed-agents-memory.md)에 저장하고 하트비트마다 검토합니다. 무엇이 중요한지 알려 주면 시간이 지나는 동안 진행 상황을 추적합니다.
- **매시간 하트비트**: [스케줄](managed-agents-schedules.md)이 매시간 에이전트를 깨워 목표를 진척시키고, 드물게 Slack에서 [플레이북](managed-agents-playbooks.md)을 제안하게 합니다.
- **밤사이 드리밍**: 야간 [스케줄](managed-agents-dreaming.md)을 통해 에이전트는 사용자 스레드를 막지 않고 메모리를 되돌아보고 재구성합니다.
- **채택할 수 있는 플레이북**: 사용자는 공유 [플레이북](managed-agents-playbooks.md)을 채택해 자신의 스케줄과 기본 설정으로 반복 작업을 실행할 수 있습니다.
- **백그라운드 서브에이전트**: 오래 걸리는 작업은 [비동기 서브에이전트](managed-agents-subagents.md)에서 실행되므로 주 에이전트가 Slack에서 계속 응답할 수 있습니다.
- **Slack 스레드 감시**: 에이전트는 자신이 활동 중인 [스레드를 감시](managed-agents-watch-mode.md)하고 답글이 도착하면 응답합니다.
- **브라우저 사용과 도구**: 사람별 [브라우저](managed-agents-browser-use.md)가 여러 대화에 걸쳐 로그인을 유지하고, [Tool Gateway](tool-gateway.md) 키트가 연결된 앱을 제공합니다.

배포 방법과 구성은 [저장소 README](https://github.com/langchain-samples/Persistent-Agent)를 참고하세요.

## 함께 보기

- [Persistent Agent 저장소](https://github.com/langchain-samples/Persistent-Agent)
- [디자인 에이전트 템플릿](managed-agents-design-agent.md)
- [패턴](managed-agents-patterns.md)
- [Managed Agents 프로젝트 배포하기](managed-agents-deploy.md)
