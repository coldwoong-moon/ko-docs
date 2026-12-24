<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/provision-resources/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 온프레미스 파일 프로비저닝

!!! note

    온프레미스 파일 프로비저닝은 Grafana v12 이상의 오픈 소스 및 Enterprise 에디션에서 사용할 수 있습니다. **Grafana Cloud에서는 사용할 수 없습니다**. 이 새로운 파일 프로비저닝 기능은 대시보드에만 사용할 수 있으며 당분간은 기존 프로비저닝을 대체하지 않습니다.

    설정 파일을 사용하는 기존 프로비저닝은 [Grafana 프로비저닝하기](../../administration/provisioning/index.md)를 참고하세요.

온프레미스 로컬 파일 프로비저닝을 사용하면 로컬 파일 시스템에 저장된 리소스를 Grafana 인스턴스에 추가할 수 있습니다. 로컬 파일 시스템의 대시보드 JSON과 기타 파일을 다른 저장소의 하나 또는 여러 폴더에 저장하는 방법을 최대 10개의 연결로 설정할 수 있습니다.

[UI를 사용하거나](file-path-setup.md#set-up-file-provisioning-using-the-ui) Grafana CLI로 [코드로](file-path-setup.md#set-up-file-provisioning-as-code) 설정할 수 있습니다. 자세한 내용은 [파일 프로비저닝 설정하기](file-path-setup.md)를 참고하세요.

파일 프로비저닝은 Git Sync와 같은 `Repository` 리소스를 사용하며 저장소 `type`은 `local`로 설정합니다.

## 작동 방식

온프레미스 파일 프로비저닝은 현재 대시보드에만 사용할 수 있습니다.

파일 프로비저닝을 설정한 후에는 다음과 같습니다.

- GitHub 저장소 또는 로컬 폴더에 저장된 대시보드가 Grafana의 `provisioned` 폴더에 나타납니다.
- 로컬 경로에 저장된 대시보드와 폴더를 `provisioned` 리소스라고 하며 Grafana UI에도 그렇게 표시됩니다.

프로비저닝된 대시보드는 로컬에서만 수정할 수 있습니다.

- 프로비저닝된 파일의 모든 변경 사항은 Grafana 데이터베이스에 반영됩니다. Grafana UI는 데이터베이스를 읽고 이러한 변경 사항을 반영하도록 UI를 업데이트합니다.
- Grafana UI를 사용하여 프로비저닝된 리소스를 편집하거나 삭제할 수 없습니다.
