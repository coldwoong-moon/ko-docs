<!-- 원문: https://docs.langchain.com/langsmith/preview-builds | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 미리 보기 빌드

병합하기 전에 Agent Server 변경 사항을 테스트할 수 있도록 풀 리퀘스트용 임시 미리 보기 Agent Server를 만듭니다.

미리 보기 빌드는 풀 리퀘스트를 위한 임시 **미리 보기 Agent Server**를 만듭니다. 부모 Agent Server를 실행하는 브랜치에 병합하기 전에 미리 보기 Agent Server로 변경 사항을 격리해 테스트하세요.

풀 리퀘스트가 미리 보기 빌드를 트리거하면 LangSmith는 소스 브랜치의 최신 커밋을 미리 보기 Agent Server의 첫 번째 리비전으로 빌드합니다. 이후 그 브랜치에 커밋할 때마다 새 리비전이 트리거됩니다.

!!! note

    미리 보기 빌드는 공개 베타이며, GitHub 통합으로 만든 LangSmith Cloud의 Agent Server에서만 사용할 수 있습니다.

## 미리 보기 빌드 활성화하기

미리 보기 빌드를 활성화하려면 다음과 같이 합니다.

1. **Agent Servers** 보기에서 Agent Server를 선택합니다.
1. 오른쪽 위에서 톱니바퀴 아이콘(**Agent Server Settings**)을 선택합니다.
1. **Preview Builds** 섹션으로 스크롤합니다.
1. **Enable preview builds**를 선택합니다.
1. **Base Branch**를 설정하거나, Agent Server의 Git ref를 사용하려면 비워 둡니다.
1. **Create Previews For**에서 트리거 모드를 선택합니다.

    - **Every pull request**: 포크에서 온 것을 제외하고 기준 브랜치로의 풀 리퀘스트가 미리 보기 빌드를 트리거합니다.
    - **Labeled pull requests**: 풀 리퀘스트에 정확한 **Trigger Label**이 있으면 미리 보기 빌드를 트리거합니다. 레이블을 제거하면 미리 보기가 삭제됩니다.

1. 미리 보기 제한을 구성합니다.

    - **Idle Timeout (Hours)**: 새 커밋 같은 풀 리퀘스트 활동 없이 이 기간이 지나면 미리 보기를 삭제합니다. 풀 리퀘스트가 닫힐 때까지 미리 보기를 유지하려면 비워 두세요. 이 설정은 새 미리 보기에 적용됩니다.
    - **Preview Limit**: 부모 Agent Server의 최대 미리 보기 Agent Server 수입니다. 제한을 초과한 풀 리퀘스트는 다른 풀 리퀘스트가 닫힐 때까지 미리 보기를 받지 못합니다.

1. **Save**를 선택합니다.

## 비밀 관리하기

LangSmith가 미리 보기 Agent Server를 만들 때 부모 Agent Server의 비밀을 상속합니다. 미리 보기 Agent Server에서 상속된 비밀을 재정의할 수 있습니다.

부모 Agent Server의 비밀을 변경해도 기존 미리 보기 Agent Server로 전파되지 않습니다.

## 미리 보기 Agent Server 삭제하기 {#delete-preview-deployments}

LangSmith는 풀 리퀘스트가 닫히거나, 트리거 레이블이 제거되거나, 구성된 유휴 타임아웃이 만료되면 미리 보기 Agent Server를 삭제합니다. 언제든지 수동으로 삭제할 수도 있습니다.

부모 Agent Server를 삭제하면 모든 미리 보기 Agent Server가 삭제됩니다.

## 함께 보기

- [클라우드에 배포하기](deploy-to-cloud.md)
- [CI/CD 파이프라인 구현하기](cicd-pipeline-example.md)
