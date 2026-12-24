<!-- 원문: https://modelcontextprotocol.io/community/communication | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 커뮤니케이션

MCP 프로젝트의 커뮤니케이션 채널, 채널이 비공개일 수 있는 경우, 결정을 기록하는 곳을 설명합니다.

이 페이지는 프로젝트의 커뮤니케이션 채널, 채널이 비공개일 수 있는 경우, 결정을 기록하는 곳을 명시합니다. 이 내용은 명세 개선 제안(Specification Enhancement Proposal, SEP)인 [SEP-994](../seps/994-shared-communication-practicesguidelines.md)로 채택되었으며, 프로세스 SEP로 변경합니다. [행동 강령](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/CODE_OF_CONDUCT.md)은 모든 채널에 적용됩니다. 프로젝트가 처음이라면 [기여하기](contributing.md)에서 시작하세요.

## 채널

| 채널 | 용도 |
| --- | --- |
| [Discord](https://discord.gg/modelcontextprotocol) | 워킹 그룹, 관심 그룹, SDK 토론을 포함한 기여자 간의 실시간 조율 |
| [회의 캘린더](https://meet.modelcontextprotocol.io/) | 공개 그룹 회의와 메인테이너 회의. 회의 진행 방식은 [회의와 채널](working-interest-groups.md#meetings-and-channels)을 참고하세요 |
| [GitHub Discussions](https://github.com/modelcontextprotocol/modelcontextprotocol/discussions) | Meeting Notes 카테고리의 회의 의제와 회의록, 그리고 공지. 이 저장소에 쓰기 권한이 있는 사람만 토론을 열 수 있습니다. 아이디어, 기능 요청, 질문은 Discord에서 시작합니다 |
| [GitHub Issues](https://github.com/modelcontextprotocol/modelcontextprotocol/issues) | 이슈 양식으로 등록하는 재현 가능한 버그, 범위가 정해진 문서 작업, CI 및 릴리스 작업. [SEP](sep-guidelines.md)는 이슈가 아니라 `seps/`에 대한 풀 리퀘스트입니다 |
| [보안 권고](policies.md#reporting-a-vulnerability) | 취약점. 공개 채널에 절대 게시하지 마세요 |

각 SDK와 프로젝트 저장소에는 자체 이슈 트래커와 Discord 채널이 있습니다. 대부분은 Discussions를 꺼 두고 대신 Issues를 사용하며, 이 저장소와 레지스트리가 주요 예외입니다. 취약점 신고는 [보안 정책](policies.md#reporting-a-vulnerability)을 따릅니다.

## Discord

[MCP 기여자 Discord](https://discord.gg/modelcontextprotocol)는 프로토콜과 관련 프로젝트에서 일하는 사람들을 위한 곳이며, 프로토콜과 그 설계에 대한 토론이 시작되는 곳입니다. 지원 채널이 아닙니다. 재현 가능한 버그는 해당 저장소에 이슈로 신고하고, MCP 사용에 관한 질문은 문서부터 살펴보세요. 이 서버에서 제품이나 서비스를 홍보하지 말고, 벤더는 명세와 관련된 예로만 언급하세요.

채널 이름은 프로젝트 전반의 토론은 `#general`, 각 워킹 그룹과 관심 그룹은 `#<name>-wg`와 `#<name>-ig`, 각 SDK는 `#<lang>-sdk-dev`입니다. 그 밖의 프로젝트에는 `#inspector-dev` 같은 채널이 있습니다. 새 그룹은 `#wg-ig-group-creation`에서 제안하세요. 응답은 가능한 범위에서 이루어집니다.

채널은 기본적으로 공개입니다. 비공개 채널은 지정된 메인테이너와 커뮤니티 중재자로 제한되며, 보안 사건(CVE와 프로토콜 취약점), 인사 및 행동 강령 관련 사안, 제한된 대상의 즉각적이거나 집중적인 대응이 필요한 조율을 위해서만 존재합니다. 일부 메인테이너 결정 채널은 읽기 전용입니다. 비공개 채널은 임시 사건 대응실이며 일상적인 개발을 위한 곳이 아닙니다. 개별 기여자에 관한 사안은 비공개로 유지할 수 있습니다.

## 결정 기록

Discord는 기록이 아닙니다. 기술 또는 거버넌스 결정으로 향하는 Discord 토론은 반드시 GitHub Discussion으로 옮겨야 합니다. SEP에 대한 코어 메인테이너의 결과를 포함한 모든 기술 및 거버넌스 결정은 `notes` 레이블이 붙은 Discussion이나 SEP의 풀 리퀘스트에 작성합니다. 명세 변경은 [변경 이력](https://modelcontextprotocol.io/specification/draft/changelog)에도 기록하고, 절차 변경은 이 커뮤니티 페이지에도 기록합니다.

기록에는 누가 결정했는지, 맥락, 검토한 선택지, 근거, 다음 단계를 적습니다. 회의 의제와 회의록은 [회의와 채널](working-interest-groups.md#meetings-and-channels)을 참고하세요.
