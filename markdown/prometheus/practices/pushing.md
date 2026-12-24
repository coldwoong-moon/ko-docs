<!-- 원문: https://prometheus.io/docs/practices/pushing/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Pushgateway를 사용해야 하는 경우

Pushgateway는 스크레이프할 수 없는 작업에서 메트릭을 푸시할 수 있게 해 주는 중개 서비스입니다. 자세한 내용은 [메트릭 푸시](../instrumenting/pushing.md)를 참고하세요.

## Pushgateway를 사용해야 하는가?

**Pushgateway는 제한된 특정 경우에만 사용하는 것을 권장합니다.** 일반적인 메트릭 수집에 Prometheus의 일반적인 풀 모델 대신 Pushgateway를 무턱대고 사용하면 여러 함정이 있습니다.

* 단일 Pushgateway를 통해 여러 인스턴스를 모니터링하면 Pushgateway가 단일 장애점이자 잠재적인 병목이 됩니다.
* (스크레이프마다 생성되는) `up` 메트릭을 통한 Prometheus의 자동 인스턴스 상태 모니터링을 잃게 됩니다.
* Pushgateway는 푸시된 시계열을 절대 잊지 않으며, Pushgateway의 API로 그 시계열을 수동으로 삭제하지 않는 한 영원히 Prometheus에 노출합니다.

마지막 항목은 작업의 여러 인스턴스가 `instance` 레이블이나 비슷한 것으로 Pushgateway에서 메트릭을 구분할 때 특히 관련이 있습니다. 그러면 원래 인스턴스의 이름이 바뀌거나 인스턴스가 제거되더라도 그 인스턴스의 메트릭은 Pushgateway에 남습니다. 메트릭 캐시로서의 Pushgateway의 수명 주기가 여기에 메트릭을 푸시하는 프로세스의 수명 주기와 근본적으로 분리되어 있기 때문입니다. 이를 Prometheus의 일반적인 풀 방식 모니터링과 비교해 보세요. 인스턴스가 (의도적이든 아니든) 사라지면 그 메트릭도 자동으로 함께 사라집니다. Pushgateway를 사용하면 그렇지 않으므로, 오래된 메트릭을 수동으로 삭제하거나 이 수명 주기 동기화를 직접 자동화해야 합니다.

**보통 Pushgateway의 유일하게 유효한 사용 사례는 서비스 수준 배치 작업의 결과를 캡처하는 것입니다**. "서비스 수준" 배치 작업은 의미상 특정 머신이나 작업 인스턴스와 관련되지 않은 작업입니다(예: 전체 서비스에서 많은 사용자를 삭제하는 배치 작업). 특정 머신이나 인스턴스의 수명 주기를 푸시된 메트릭과 분리하기 위해, 이런 작업의 메트릭에는 머신이나 인스턴스 레이블이 포함되지 않아야 합니다. 이렇게 하면 Pushgateway에서 오래된 메트릭을 관리하는 부담이 줄어듭니다. [배치 작업 모니터링 모범 사례](instrumentation.md#batch-jobs)도 참고하세요.

## 대체 전략

인바운드 방화벽이나 NAT 때문에 타깃에서 메트릭을 풀할 수 없다면 Prometheus 서버도 네트워크 장벽 뒤로 옮기는 것을 고려하세요. 일반적으로 모니터링 대상 인스턴스와 같은 네트워크에서 Prometheus 서버를 실행하는 것을 권장합니다. 그렇지 않으면 Prometheus가 방화벽이나 NAT를 통과할 수 있게 해 주는 [PushProx](https://github.com/RobustPerception/PushProx)를 고려하세요.

머신과 관련된 배치 작업(예: 자동 보안 업데이트 크론 작업이나 구성 관리 클라이언트 실행)의 경우, Pushgateway 대신 [Node Exporter](https://github.com/prometheus/node_exporter)의 [textfile 수집기](https://github.com/prometheus/node_exporter#textfile-collector)를 사용해 결과 메트릭을 노출하세요.
