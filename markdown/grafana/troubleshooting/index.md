<!-- 원문: https://grafana.com/docs/grafana/latest/troubleshooting/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 문제 해결

이 페이지에서는 일반적인 Grafana 문제를 해결하는 데 도움이 되는 몇 가지 도구와 조언을 나열합니다.

- [진단 번들 생성하기](https://grafana.com/docs/grafana/latest/troubleshooting/generate-diagnostic-bundle/): 데이터 소스 진단 번들을 생성하여 문제 해결을 위해 Grafana Labs 지원팀에 보냅니다.
- [HAR 캡처](har-captures/index.md): 문제 해결을 위해 Grafana Labs 지원팀에 보낼 HAR 캡처를 생성합니다.
- [Grafana 지원팀에 패널 보내기](send-panel-to-grafana-support/index.md): 문제 해결을 위해 Grafana Labs 지원팀에 패널을 보냅니다.

## 변환 문제 해결하기

변환의 순서는 중요합니다. 여러 변환의 최종 데이터 출력이 잘못되어 보이면 변환 순서를 바꿔 보세요. 각 변환은 원래의 원시 데이터가 아니라 이전 변환이 반환한 데이터를 변환합니다.

자세한 내용은 [변환 디버그하기](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/query-transform-data/transform-data/#debug-a-transformation)를 참고하세요.

## 로그로 문제 해결하기

오류나 문제가 발생하면 Grafana 서버 로그를 확인할 수 있습니다. 로그는 보통 Unix 시스템에서는 `/var/log/grafana/grafana.log`에, 다른 플랫폼과 수동 설치에서는 `<grafana_install_dir>/data/log`에 있습니다.

Grafana 설정 파일에서 로그 수준을 변경하여 더 많은 로그를 활성화할 수 있습니다. 자세한 내용은 [`gcx` Grafana CLI](https://grafana.com/docs/grafana/latest/as-code/observability-as-code/grafana-cli/gcx/)와 [설정의 log 섹션](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/#log)을 참고하세요.

## 서버 측 이미지를 렌더링할 때 텍스트가 누락됨(RPM 기반 Linux)

서버 측 이미지 렌더링은 예를 들어 경보 알림에서 시각화를 공유하는 데 도움이 되는 선택적 기능입니다.

이미지에 텍스트가 없으면 글꼴 패키지가 설치되어 있는지 확인하세요.

```bash
sudo yum install fontconfig
sudo yum install freetype*
sudo yum install urw-fonts
```

## 백엔드 성능 문제 해결하기

높은 메모리나 CPU 사용량 같은 백엔드 성능 문제가 발생하면 [Grafana 문제 해결을 위한 프로파일링과 트레이싱 설정하기](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/configure-tracing/)를 참고하세요.

## 추가 도움말

질문하고, 문제를 보고하고, 변경을 제안할 때는 알맞은 곳을 이용하세요.

- **GitHub 이슈와 풀 리퀘스트**: Grafana 코어와 유지 관리되는 플러그인의 재현 가능한 버그, 작고 실행 가능한 기능 요청, 풀 리퀘스트를 통한 코드나 문서 변경에 사용합니다. 일반적인 '어떻게 하나요' 질문은 피하세요. 보안 문제는 [보안 정책](https://github.com/grafana/grafana/security/policy)을 따르세요.
- **Grafana 커뮤니티 포럼**: 질문, 문제 해결, 모범 사례, 플러그인 개발 Q&A, 초기 아이디어 논의에 사용합니다. 포럼은 검색 가능한 공개 지식 베이스를 만들어 같은 문제와 질문이 있는 다른 사람을 돕습니다. 확실하지 않다면 여기에서 시작하세요: [Grafana 커뮤니티 포럼](https://community.grafana.com/).
- **Grafana 커뮤니티 Slack**: 빠르고 시급한 대화와 네트워킹에 사용합니다. 긴 문제 해결이나 결정에는 Slack에 의존하지 마세요. 공개 기록이 남도록 결과를 포럼 주제나 GitHub 이슈/PR에 다시 공유하세요: [Grafana 커뮤니티 Slack](https://slack.grafana.com).

!!! note

    **어디에서 시작해야 할지 모르겠나요?** 포럼에 새 주제를 여세요! GitHub 이슈나 풀 리퀘스트가 더 적절하다면 유지 관리자와 커뮤니티 구성원이 안내해 줄 것입니다.
