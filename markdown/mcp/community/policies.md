<!-- 원문: https://modelcontextprotocol.io/community/policies | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 프로젝트 정책

MCP 프로젝트에 참여하는 모든 사람에게 적용되는 상시 정책과 각 정책이 정의된 곳을 안내합니다.

이 페이지는 회의, Discord, 그리고 [`modelcontextprotocol`](https://github.com/modelcontextprotocol) 조직 아래의 모든 저장소에서 MCP 프로젝트에 참여하는 모든 사람에게 적용되는 정책을 나열합니다. 그룹 리드와 진행자는 회의 의제에서 이 페이지를 링크합니다.

## 행동 강령

[행동 강령](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/CODE_OF_CONDUCT.md)은 모든 채널, 저장소, 회의에 적용됩니다. 신고는 [mcp-coc@anthropic.com](mailto:mcp-coc@anthropic.com)으로 보내세요. [커뮤니티 중재자](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/MAINTAINERS.md#community-moderators)가 [기여자 사다리](contributor-ladder.md#community-moderator)에 따라 신고를 처리하고 필요하면 코어 메인테이너에게 에스컬레이션합니다.

## 반독점

참여자는 서로 경쟁하는 조직에서 일하는 경우가 많습니다. MCP는 Model Context Protocol a Series of LF Projects, LLC로 조직되어 있으므로, 반독점 정책을 포함한 [LF Projects 정책](https://www.lfprojects.org/policies/)이 모든 참여자에게 적용됩니다. 프로젝트 자체의 [반독점 정책](antitrust.md)은 회의와 표준 제정 논의를 진행하는 방법을 명시합니다.

## 라이선스와 지식 재산권

코드와 명세에 대한 기여는 Apache License 2.0에 따라, 그 밖의 문서는 CC-BY-4.0에 따라 이루어지며, 저작권 양도는 없습니다. 기준이 되는 문서는 [일반 프로젝트 정책](governance.md#general-project-policies)입니다.

## AI의 도움을 받은 기여

기여에 AI의 도움을 받았다면 그 정도와 함께 풀 리퀘스트나 이슈에 반드시 공개해야 합니다. AI가 작성한 리뷰 답변과 댓글도 포함되며, 사소한 띄어쓰기나 오타 수정만 예외입니다. 전체 정책은 조직의 모든 저장소에 적용되는 [AI_POLICY.md](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/AI_POLICY.md)에 있습니다.

## 취약점 신고

!!! warning "Warning"

    공개 이슈, 토론, 풀 리퀘스트에 보안 문제를 신고하지 마세요.

영향을 받는 저장소의 `github.com/modelcontextprotocol/<repo>/security/advisories/new`에서 비공개 권고를 여세요. 비공개 취약점 신고는 명세 저장소와 모든 공식 SDK 및 프로젝트 저장소에서 활성화되어 있습니다. 신고하기 전에 [SECURITY.md](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/SECURITY.md)를 읽으세요. 이 문서는 [포함할 내용](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/SECURITY.md#what-to-include)을 알려 주고, [신뢰 모델과 취약점이 아니라 의도된 동작](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/SECURITY.md#intended-behaviors-and-trust-model)(stdio 명령 실행, stdio 피어에 의한 서비스 거부, 서버의 부수 효과, LLM이 주도하는 도구 호출)을 설명하며, [여전히 범위에 포함되는 것](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/SECURITY.md#what-remains-in-scope)을 나열합니다.

비공개 권고는 프로젝트의 긴급 보안 신고 수단이기도 합니다. 활발히 악용되고 있는 취약점과 심각한 사건은 영향을 받는 저장소의 비공개 권고로 신고하세요. 신고 첫머리에 취약점이 활발히 악용되고 있거나 사건이 진행 중이라는 점을 밝히세요.

신고를 받은 메인테이너는 권고가 함께 공개되도록 영향을 받는 모든 SDK에 걸쳐 수정과 권고를 조율하며, 근본 원인이 명세에 있으면 명세 메인테이너에게 제기합니다([SDK 취약점 공개](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/SECURITY.md#sdk-vulnerability-disclosure) 참고). CVE는 GitHub의 CNA를 통해 할당됩니다. 어느 저장소에 신고할지를 포함해 신고 자체가 아닌 질문은 `#security-ig`의 [보안 관심 그룹](interest-groups/security.md)으로 보내세요.

## EU 사이버 복원력법(CRA) 스튜어드십

Model Context Protocol 프로젝트는 공식 SDK를 포함해 궁극적으로 상업 활동을 위한 소프트웨어를 게시합니다. 이 프로젝트는 [Linux Foundation CRA 스튜어드십 프레임워크](https://www.linuxfoundation.org/security)에 따라 지원을 받습니다. CRA가 이와 같은 프로젝트에 무엇을 요구하는지는 Linux Foundation의 [오픈 소스 프로젝트를 위한 CRA 지침](https://bestpractices.linuxfoundation.org/regulatory/cra/index.html)을 참고하세요.

활발히 악용되고 있는 취약점이나 릴리스 프로세스의 침해 같은 심각한 사건을 알게 된 메인테이너는 문제를 수정하는 동시에 [Discord](communication.md#discord)의 `#security-disclosures`에서 코어 메인테이너나 리드 메인테이너에게 반드시 즉시 알려야 하며, 알리는 것이 수정을 대신해서는 절대 안 됩니다. 통지를 받은 코어 메인테이너나 리드 메인테이너는 steward@linuxfoundation.org로 Linux Foundation의 CRA 스튜어드에게 연락하고 그 이후로 스튜어드와 협력합니다. 이렇게 하면 프로젝트가 스튜어드에게 한목소리로 이야기하게 됩니다. CRA는 스튜어드의 보고에 짧은 기한을 정하며, 24시간 이내의 조기 경보와 72시간 이내의 더 자세한 통지로 시작합니다. 권고가 있는 경우, 프로젝트가 문제를 처음 알게 된 시점과 스튜어드에게 통지한 시점을 권고에 기록합니다.

악용된 증거가 없는 취약점은 CRA 에스컬레이션 대상이 아닙니다. 다른 메인테이너는 스튜어드에게 직접 연락하지 않으며, 신고자는 반드시 비공개 권고를 사용해야 합니다.

## 커뮤니케이션과 기록

[커뮤니케이션](communication.md)은 어떤 채널을 무엇에 쓰는지, 채널이 언제 비공개일 수 있는지, 결정을 어디에 기록하는지 명시합니다.
