<!-- 원문: https://grafana.com/docs/grafana/latest/whatsnew/whats-new-in-v12/whats-new-in-v12-0/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana v12.0의 새로운 기능

Grafana 12.0에 오신 것을 환영합니다! 공유할 내용이 *아주* 많습니다. 이번 릴리스에서는 Grafana Drilldown(이전의 Explore Metrics, Logs, Traces), Grafana 관리형 경보 및 기록 규칙, 클라우드 마이그레이션, 플러그인 관리 도구가 정식 출시됩니다. 새로운 [미리 보기 및 실험적](https://grafana.com/docs/release-life-cycle/) 도구도 사용해 볼 수 있습니다. Git Sync로 대시보드를 GitHub 저장소에 직접 동기화하고, 새로운 Terraform 공급자와 CLI를 사용해 보세요. 대시보드에 탭, 새로운 레이아웃, 조건부 로직을 추가하고 테이블과 지오맵을 훨씬 더 빠르게 로드하세요. SQL 표현식으로 여러 소스의 데이터를 제한 없이 조인하고 변환하세요. Grafana Cloud와 Enterprise에서는 SCIM(System for Cross-Domain Identity Management)을 사용하여 SAML ID 공급자의 사용자와 팀을 즉시 동기화하세요. 마지막으로 사용자 인터페이스의 여러 새로운 색상 테마 중 하나를 적용해 보는 것도 잊지 마세요.

이러한 기능과 Grafana의 더 많은 개선 사항에 대해 계속 읽어 보세요!

[동영상](https://www.youtube.com/watch?v=mHSzaVYBh38)

이 릴리스의 모든 변경 사항에 대한 더 자세한 내용은 [변경 로그](https://github.com/grafana/grafana/blob/main/CHANGELOG.md)를 참고하세요. v12.0으로 업그레이드할 때 권장하는 구체적인 단계는 [업그레이드 가이드](../../upgrade-guide/upgrade-v12/upgrade-v12.0/index.md)를 확인하세요.

## Grafana v12.0의 호환성을 깨는 변경 사항

Grafana v12.0에서는 더 자신 있게 업그레이드할 수 있도록 [호환성을 깨는 변경 사항](#breaking-changes) 목록도 제공합니다. 여기서 호환성을 깨는 변경 사항이란 사용자나 운영자가 어떤 조치를 취해야 하는 모든 변경을 말합니다. 여기에는 다음이 포함됩니다.

- 시스템의 한 부분에서 이루어져 다른 구성 요소의 실패를 일으킬 수 있는 변경
- 기능의 사용 중단 또는 제거
- 자동화를 중단시킬 수 있는 API 변경
- Grafana의 일부 플러그인이나 기능에 영향을 주는 변경
- 롤백할 수 없는 마이그레이션

각 변경 사항에 제공된 정보는 다음과 같은 역할을 합니다.

- 영향을 받는지 판단하는 데 도움을 줍니다.
- 변경 사항이나 관련 배경 정보를 설명합니다.
- 변경의 영향을 완화하거나 마이그레이션하는 방법을 안내합니다.
- 추가 학습 자료를 제공합니다.

[이 릴리스의 새 기능 목록](https://grafana.com/docs/grafana/latest/whatsnew/whats-new-in-v12/whats-new-in-v12-0/)
