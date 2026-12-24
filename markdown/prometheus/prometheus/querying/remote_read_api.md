<!-- 원문: https://prometheus.io/docs/prometheus/latest/querying/remote_read_api/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 원격 읽기 API

!!! note

    이 API는 현재 안정 API의 일부로 간주되지 않으며, Prometheus의 비메이저 버전 릴리스 사이에도 변경될 수 있습니다.

이 API는 Prometheus의 데이터 읽기 기능을 제공합니다. 이 인터페이스는 [snappy](https://github.com/google/snappy) 압축을 요구합니다. API 정의는 [여기](https://github.com/prometheus/prometheus/blob/main/prompb/remote.proto)에 있습니다. Protobuf 정의는 [buf.build](https://buf.build/prometheus/prometheus/docs/main:prometheus#prometheus.ReadRequest)에서도 볼 수 있습니다.

요청은 다음 엔드포인트로 보냅니다.

```
/api/v1/read
```

## 외부 레이블과 원격 읽기

`global`의 `external_labels` 설정은 원격 읽기의 양쪽에 영향을 줍니다.

- **원격 읽기 노출:** Prometheus는 `/api/v1/read`를 통해 반환되는 모든 시계열에 `external_labels`를 덧붙입니다. 이 레이블은 TSDB에 저장되지 않으며 응답 시점에 추가됩니다. 외부 레이블과 일치하는 수신된 동등 매처는 TSDB가 쿼리를 충족할 수 있도록 빈 문자열과 일치하게 다시 작성됩니다.
- **원격 읽기 사용:** 쿼리하는 Prometheus는 요청에 자신의 `external_labels`를 추가 동등 매처로 보낸 다음, 응답에서 이를 제거합니다.

쿼리하는 Prometheus에 원격 서버와 다르거나 원격 서버에 없는 `external_labels`가 있으면, 매처가 일치하지 않으므로 쿼리가 결과를 반환하지 않을 수 있습니다. 쿼리하는 쪽의 모든 `external_labels`가 원격 쪽에 있는 레이블과 일치하는지 확인하세요.

## 샘플

요청한 쿼리와 일치하는 원시 샘플 목록이 포함된 메시지를 반환합니다.

## 스트리밍 청크

스트리밍 청크는 청크를 인코딩하기 위해 [Gorilla](http://www.vldb.org/pvldb/vol8/p1816-teller.pdf) 압축에서 영감을 받은 XOR 알고리즘을 사용합니다. 다만 초 단위가 아니라 밀리초 단위의 해상도를 제공합니다.
