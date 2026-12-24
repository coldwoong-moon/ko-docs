<!-- 원문: https://prometheus.io/docs/instrumenting/pushing/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 메트릭 푸시

때로는 스크레이프할 수 없는 구성 요소를 모니터링해야 합니다. [Prometheus Pushgateway](https://github.com/prometheus/pushgateway)를 사용하면 [수명이 짧은 서비스 수준 배치 작업](../practices/pushing.md)의 시계열을, Prometheus가 스크레이프할 수 있는 중간 작업으로 푸시할 수 있습니다. Prometheus의 단순한 텍스트 기반 노출 형식과 결합하면 클라이언트 라이브러리 없이 셸 스크립트까지도 쉽게 계측할 수 있습니다.

* Pushgateway 사용과 Unix 셸에서의 사용에 대한 자세한 내용은 프로젝트의 [README.md](https://github.com/prometheus/pushgateway#readme)를 참고하세요.

* Java에서 사용하려면 [Pushgateway 문서](https://prometheus.github.io/client_java/exporters/pushgateway/)를 참고하세요.

* Go에서 사용하려면 [Push](https://pkg.go.dev/github.com/prometheus/client_golang/prometheus/push#Pusher.Push)와 [Add](https://pkg.go.dev/github.com/prometheus/client_golang/prometheus/push#Pusher.Add) 메서드를 참고하세요.

* Python에서 사용하려면 [Pushgateway로 내보내기](../client_python/exporting/pushgateway.md)를 참고하세요.

* Ruby에서 사용하려면 [Pushgateway 문서](https://github.com/prometheus/client_ruby#pushgateway)를 참고하세요.

* [Prometheus 프로젝트 외부에서 유지 관리하는 클라이언트 라이브러리](clientlibs.md)의 Pushgateway 지원에 대해서는 각각의 문서를 참고하세요.
