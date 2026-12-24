<!-- 원문: https://prometheus.io/docs/prometheus/latest/management_api/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 관리 API

Prometheus는 자동화와 통합을 용이하게 하는 관리 API 집합을 제공합니다.

## 상태 확인

```
GET /-/healthy
HEAD /-/healthy
```

이 엔드포인트는 항상 200을 반환하며 Prometheus의 상태를 확인하는 데 사용해야 합니다.

## 준비 상태 확인

```
GET /-/ready
HEAD /-/ready
```

이 엔드포인트는 Prometheus가 트래픽을 처리할(즉, 쿼리에 응답할) 준비가 되면 200을 반환합니다.

## 다시 로드

```
PUT  /-/reload
POST /-/reload
```

이 엔드포인트는 Prometheus 설정과 규칙 파일의 다시 로드를 트리거합니다. 기본적으로 비활성화되어 있으며 `--web.enable-lifecycle` 플래그로 활성화할 수 있습니다.

또는 Prometheus 프로세스에 `SIGHUP`을 보내 설정 다시 로드를 트리거할 수 있습니다.

## 종료

```
PUT  /-/quit
POST /-/quit
```

이 엔드포인트는 Prometheus의 정상 종료를 트리거합니다. 기본적으로 비활성화되어 있으며 `--web.enable-lifecycle` 플래그로 활성화할 수 있습니다.

또는 Prometheus 프로세스에 `SIGTERM`을 보내 정상 종료를 트리거할 수 있습니다.
