<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/git-sync/add-resources/dashboards-copy/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 개별 대시보드를 골라 복사하기

!!! note

    현재 Git Sync는 대시보드와 폴더만 관리합니다. 알림, 데이터 소스, 라이브러리 패널은 아직 지원되지 **않습니다**.

    기존 대시보드를 마이그레이션하려면 [기존 대시보드 마이그레이션하기](dashboards-migrate.md)를 참고하세요.

다음 방법을 사용하여 하나 이상의 대시보드 사본을 Git Sync로 프로비저닝된 폴더에 추가합니다. 각 사본은 새 UID로 생성되므로 원본 대시보드는 그대로 유지되며 아무것도 삭제할 필요가 없습니다. 기존 링크는 사본이 아니라 원본 대시보드를 계속 가리킵니다.

- [대시보드 가져오기로 대시보드 추가하기](#add-a-dashboard-using-import-dashboards)
- [Grafana UI에서 기존 대시보드 복사하기](#copy-an-existing-dashboard-from-the-grafana-ui)

## 대시보드 가져오기로 대시보드 추가하기

Grafana UI 또는 HTTP API를 사용하여 Git Sync로 프로비저닝된 폴더에 대시보드를 직접 가져올 수 있습니다.

[Image: 대시보드 가져오기](https://grafana.com/static/img/docs/ascode/gitsync-dashboards-import.png)

Git Sync UI에서 대시보드 가져오기 도구에 접근하는 방법은 다음과 같습니다.

1. 연결의 **Dashboards** 탭으로 이동합니다.
1. 오른쪽 위 모서리에서 **New**를 클릭합니다.
1. **Import dashboard**를 선택하면 마법사로 이동합니다.
1. 대시보드 JSON을 업로드하거나 붙여 넣습니다.
1. 브랜치와 저장소 폴더를 포함한 관련 필드를 입력하고 **Import**를 누릅니다.
1. 풀 리퀘스트를 열고 평소 워크플로를 따라 병합합니다. 가져온 대시보드가 나타날 때까지 몇 분이 걸릴 수 있습니다.

다음 사항에 유의하세요.

- 일반 대시보드 JSON을 가져오면 새 UID를 가진 새 대시보드가 생성됩니다. (마이그레이션을 위해) 원래 UID를 유지하려면 마법사에서 UID를 제공하거나 `metadata.name`이 이미 설정된 리소스 파일을 가져오세요. [기존 대시보드 마이그레이션하기](#migrate-existing-dashboards-to-git-sync)를 참고하세요.
- UID는 조직마다 전역적으로 고유합니다. 두 저장소의 대시보드가 같은 UID를 공유하면 충돌합니다.
- 저장소에서 서로 다른 경로에 있다면 두 대시보드가 같은 제목을 공유할 수 있습니다. 대상 경로에 같은 이름의 파일이 이미 있으면 무언가를 덮어쓰기 전에 가져오기가 중지됩니다.

자세한 내용은 데이터 시각화 문서의 [대시보드 가져오기](../../../visualizations/dashboards/build-dashboards/import-dashboards/index.md)를 참고하세요.

!!! note

    변경 사항이 화면에 반영되기까지 몇 분이 걸릴 수 있습니다. 반영되지 않으면 UI를 수동으로 새로 고치세요.

## Grafana UI에서 기존 대시보드 복사하기

Grafana UI에서 대시보드 사본을 프로비저닝된 폴더에 직접 저장할 수도 있습니다. 이렇게 하면 새 UID를 가진 새 대시보드가 생성되고 원본은 그대로 남습니다.

이렇게 하려면 다음 단계를 따르세요.

1. 대시보드가 **Editable** 모드인지 확인합니다.
1. 오른쪽 위 모서리에서 **Save** 또는 **Save as**를 선택합니다.
1. 메뉴에서 다음을 지정합니다.
    - **Target folder**: Grafana UI에서 대시보드를 저장할 프로비저닝된 폴더를 선택합니다.
    - **Branch**: 작업할 프로비저닝된 저장소의 브랜치 이름을 입력하거나 새 브랜치를 생성합니다. `main`에 직접 커밋하는 것은 지원되지 않습니다.
    - **Folder**: 동기화 저장소의 폴더가 있으면 입력합니다.
    - 나머지 필드를 알맞게 입력합니다.
1. **Save**를 클릭합니다.
1. 동기화된 GitHub 저장소에서 동기화할 대시보드가 있는 브랜치를 병합합니다.
