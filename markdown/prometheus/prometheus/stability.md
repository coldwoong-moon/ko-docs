<!-- 원문: https://prometheus.io/docs/prometheus/latest/stability/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# API 안정성 보장

Prometheus는 메이저 버전 안에서 API 안정성을 약속하며, 주요 기능에 대해 호환성을 깨는 변경을 피하려고 노력합니다. 외관에 관한 기능, 아직 개발 중인 기능, 타사 서비스에 의존하는 기능 등 일부 기능은 여기에 포함되지 않습니다.

3.x에서 안정적인 것으로 간주되는 사항은 다음과 같습니다.

* 쿼리 언어와 데이터 모델
* 경보 규칙과 기록 규칙
* 수집 노출 형식
* v1 HTTP API(대시보드와 UI에서 사용), 명시적으로 실험적이라고 표시된 엔드포인트 제외
* 설정 파일 형식(서비스 디스커버리와 원격 읽기/쓰기 제외, 아래 참고)
* 규칙/경보 파일 형식
* 콘솔 템플릿 문법과 의미 체계
* [1.0 명세](https://prometheus.io/docs/specs/prw/remote_write_spec/)에 따른 원격 쓰기 전송과 수신
* 에이전트 모드
* OTLP 수신기 엔드포인트

3.x에서 불안정한 것으로 간주되는 사항은 다음과 같습니다.

* 실험적이거나 변경될 수 있다고 나열된 모든 기능. 다음을 포함합니다.
    * [`double_exponential_smoothing` PromQL 함수](https://github.com/prometheus/prometheus/issues/2458)
    * 원격 읽기와 원격 읽기 엔드포인트
* 서버 측 HTTPS와 기본 인증
* `static_configs`, `file_sd_configs`, `http_sd_config`를 제외한 서비스 디스커버리 통합
* 서버의 일부인 패키지의 Go API
* 웹 UI가 생성하는 HTML
* Prometheus 자체의 /metrics 엔드포인트에 있는 메트릭
* 정확한 디스크 형식. 다만 잠재적인 변경은 향후 버전과 호환되며 Prometheus가 투명하게 처리합니다.
* 로그 형식

Prometheus 2.x의 안정성 보장은 [2.x 문서](https://prometheus.io/docs/prometheus/2.55/stability/)에서 볼 수 있습니다.

실험적/불안정으로 표시된 기능을 사용하지 않는 한, 메이저 버전 안의 업그레이드는 보통 운영상의 조정 없이, 문제가 생길 위험이 거의 없이 수행할 수 있습니다. 호환성을 깨는 변경은 릴리스 노트에 `CHANGE`로 표시됩니다.
