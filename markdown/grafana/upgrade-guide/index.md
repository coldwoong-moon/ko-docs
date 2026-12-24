<!-- 원문: https://grafana.com/docs/grafana/latest/upgrade-guide/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana 업그레이드하기

최신 수정 사항과 개선 사항을 계속 적용받을 수 있도록 Grafana를 자주 업그레이드하는 것이 좋습니다. 지원되는 어느 릴리스에서든 지원되는 다른 릴리스로 업그레이드할 수 있습니다.

Grafana 업그레이드는 하위 호환되므로 업그레이드 과정이 간단하며, 대시보드와 그래프는 변경되지 않습니다.

Grafana 릴리스에서 무엇을 사용할 수 있는지 알아보려면 [새로운 기능](https://grafana.com/docs/grafana/latest/whatsnew/)을 참고하세요.

다음 업그레이드 안내 중 하나를 참고하세요.

- [업그레이드 전략](when-to-upgrade/index.md)
- [v13으로 업그레이드하기](upgrade-v13/index.md)
- [v12로 업그레이드하기](upgrade-v12/index.md)
- [v11로 업그레이드하기](upgrade-v11/index.md)

Grafana v10.4 및 이전 버전의 업그레이드 안내는 문서 보관소에 있습니다. [v10.4](https://archive.grafana.com/docs/grafana/v10.4/upgrade-guide/upgrade-v10.4/), [v10.3](https://archive.grafana.com/docs/grafana/v10.3/upgrade-guide/upgrade-v10.3/), [v10.2](https://archive.grafana.com/docs/grafana/v10.2/upgrade-guide/upgrade-v10.2/), [v10.1](https://archive.grafana.com/docs/grafana/v10.1/upgrade-guide/upgrade-v10.1/), [v10.0](https://archive.grafana.com/docs/grafana/v10.0/upgrade-guide/upgrade-v10.0/), [v9.5](https://archive.grafana.com/docs/grafana/v9.5/upgrade-guide/upgrade-v9.5/).

## 업그레이드 중의 검색 및 목록 페이지 나누기

여러 Grafana 인스턴스를 롤링 업그레이드하는 동안, 연속된 요청이 서로 다른 버전을 실행하는 인스턴스에 도달하면 페이지를 나눈 검색과 일부 리소스 목록 요청이 일시적으로 HTTP `400`을 반환할 수 있습니다. 롤백 전에 시작된 페이지 나누기도 실패할 수 있습니다.

이런 일이 발생하면 영향을 받은 검색 또는 목록 요청을 첫 페이지부터 다시 시작하세요.
