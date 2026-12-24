<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/git-sync/add-resources/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana에서 프로비저닝되지 않은 리소스 추가하기

!!! note

    Git Sync 기능은 계속 발전하고 있습니다. 지원이 필요하거나 문제를 발견하면 [Grafana에 문의](https://grafana.com/help/)하여 이 기능을 개선하는 데 도움을 주세요.

현재 Git Sync는 대시보드와 폴더만 관리합니다. 알림, 데이터 소스, 라이브러리 패널은 아직 지원되지 **않습니다**.

프로비저닝되지 않은 리소스는 Grafana UI에서 생성한 대시보드처럼 어떤 코드형 도구도 프로비저닝하거나 관리하지 않는 리소스입니다. Terraform 같은 다른 도구가 리소스를 관리하는 경우 Git Sync가 그 자리에서 관리를 넘겨받을 수 없습니다. 먼저 [관리자에서 리소스 해제하기](../../resources/manage-resources.md#release-a-resource-from-its-manager)를 참고하세요. 두 개념에 대한 자세한 내용은 [프로비저닝된 리소스와 관리형 리소스](../../resources/index.md#provisioned-and-managed-resources)를 참고하세요.

프로비저닝되지 않은 기존 리소스를 동기화하려는 경우 두 가지 옵션이 있습니다.

- [개별 대시보드를 골라 복사하기](dashboards-copy.md): 선택한 대시보드의 사본을 프로비저닝된 폴더에 추가합니다. Grafana는 **새 UID**를 가진 **새** 대시보드를 생성합니다. 원본은 그대로 유지되고 기존 링크도 계속 원본을 가리킵니다.
    - 가장 간단한 옵션이며 아무것도 삭제할 필요가 없습니다.
- [기존 대시보드 마이그레이션하기](dashboards-migrate.md): **UID를 유지하면서** 기존 대시보드를 Git Sync 아래로 옮기므로 기존 링크와 참조가 계속 작동합니다.
    - 이 옵션은 리소스를 그 자리에서 편입하고 원본 리소스를 삭제해야 하므로 더 주의가 필요합니다.
    - 대시보드를 마이그레이션하기로 했다면 자세한 내용은 [시작하기 전에](dashboards-migrate.md#before-you-begin)를 참고하세요.

## Git으로 관리되는 대시보드 다루기

대시보드를 Git에 저장하면 자동으로 동기화되며, 다른 프로비저닝된 리소스와 똑같이 다룰 수 있습니다. 자세한 내용은 [프로비저닝된 대시보드 다루기](../provisioned-dashboards.md)를 참고하세요.
