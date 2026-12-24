<!-- 원문: https://prometheus.io/docs/alerting/latest/management_api/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 관리 API

Alertmanager는 자동화와 통합을 쉽게 하는 관리 API 집합을 제공합니다.

### 상태 확인

```
GET /-/healthy
HEAD /-/healthy
```

이 엔드포인트는 항상 200을 반환하며 Alertmanager의 상태를 확인하는 데 사용해야 합니다.

### 준비 상태 확인

```
GET /-/ready
HEAD /-/ready
```

이 엔드포인트는 Alertmanager가 트래픽을 처리할(즉, 쿼리에 응답할) 준비가 되면 200을 반환합니다.

### 다시 로드

```
POST /-/reload
```

이 엔드포인트는 Alertmanager 설정 파일의 다시 로드를 트리거합니다.

설정 다시 로드를 트리거하는 다른 방법은 Alertmanager 프로세스에 `SIGHUP`을 보내는 것입니다.
