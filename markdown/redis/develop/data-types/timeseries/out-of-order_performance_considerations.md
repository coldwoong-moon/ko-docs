<!-- 원문: https://redis.io/docs/latest/develop/data-types/timeseries/out-of-order_performance_considerations/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 순서가 뒤바뀐/백필 수집의 성능 고려 사항

순서가 뒤바뀐/백필 수집의 성능 고려 사항

더 오래된 타임스탬프를 시계열에 삽입하면 새 표본의 시간대에 해당하는 메모리 청크를 주 메모리에서 가져와야 할 수 있습니다(이 청크에 대한 자세한 내용은 [여기](https://redislabs.com/blog/redistimeseries-ga-making-4th-dimension-truly-immersive/)에서 읽을 수 있습니다). 이 청크가 압축된 청크라면 삽입하거나 업데이트하기 전에 디코딩도 해야 합니다. 이는 메모리 집약적이고 디코딩의 경우 계산 집약적인 작업이므로 달성 가능한 전체 수집 속도에 영향을 줍니다.

수집 성능은 저희에게 매우 중요하므로, 순서가 뒤바뀐 백필 비율이 고성능 TSDB 전체에 미치는 영향을 평가하고 투명하게 공개하게 되었습니다.

이를 위해 순서가 뒤바뀐 비율, 시계열의 압축, 동시에 사용하는 클라이언트 수, 명령 파이프라이닝처럼 전체 시스템 성능을 좌우하는 핵심 요소를 제어할 수 있는 Go 벤치마크 클라이언트를 만들었습니다. 벤치마크 드라이버의 전체 구성 세부 정보와 매개변수는 이 [GitHub 링크](https://github.com/RedisTimeSeries/redistimeseries-ooo-benchmark)를 참고하세요.

또한 모든 벤치마크 변형은 저희 벤치마크 테스트 인프라를 통해 프로비저닝한 Amazon Web Services 인스턴스에서 실행했습니다. 벤치마크 클라이언트와 데이터베이스 서버는 별도의 c5.9xlarge 인스턴스에서 실행했습니다. 테스트는 RedisTimeSeries 버전 1.4를 사용한 단일 샤드 설정에서 수행했습니다.

아래에서 압축된 청크와 압축되지 않은 청크 각각에 대해 달성 가능한 초당 연산 수와 순서가 뒤바뀐 비율의 상관관계를 볼 수 있습니다.

## 압축된 청크에서 순서가 뒤바뀐/백필 수집의 영향 분석

압축된 청크에서는 순서가 뒤바뀐 데이터 포인트 하나가 전체 청크의 이중 델타 압축을 완전히 해제해야 함을 뜻하므로, 순서가 뒤바뀐 쓰기의 오버헤드가 더 클 것으로 예상해야 합니다.

경험칙으로, 순서가 뒤바뀐 압축 청크의 성능을 높이려면 청크 크기를 가능한 한 줄이세요. 청크가 작으면 이중 델타 압축 해제의 계산이 줄어 전체 영향도 줄어들지만, 압축률이 낮아지는 단점이 있습니다.

아래 그래프와 표의 요점은 다음과 같습니다.

- 현재 기본 청크 크기(4096바이트)에서 데이터베이스가 순서가 뒤바뀐 표본을 1% 받으면 수집 속도에 미치는 전체 영향은 10% 정도입니다.

- 5%, 10%, 심지어 25%처럼 순서가 뒤바뀐 비율이 더 높으면 초당 연산 수가 전체적으로 35%에서 75%까지 줄어듭니다. 이 수준의 비율에서는 청크 크기를 줄이는 것을 꼭 고려해야 합니다.

- 순서가 뒤바뀐 수집이 99%일 때도 달성 가능한 초당 연산 수의 감소는 최대 95%로 관찰되었습니다. (이 경우에도 청크 크기를 줄이면 영향을 절반으로 줄일 수 있습니다.)

![compressed-overall-ops-sec-vs-out-of-order-percentage](../../../../../redis/img/timeseries_compressed-overall-ops-sec-vs-out-of-order-percentage.webp)

![compressed-overall-p50-lat-vs-out-of-order-percentage](../../../../../redis/img/timeseries_compressed-overall-p50-lat-vs-out-of-order-percentage.webp)

![compressed-out-of-order-overhead-table](../../../../../redis/img/timeseries_compressed-out-of-order-overhead-table.webp)

## 압축되지 않은 청크에서 순서가 뒤바뀐/백필 수집의 영향 분석

아래 차트와 표에서 볼 수 있듯이 청크 크기는 순서가 뒤바뀐 수집의 전체 영향을 좌우하지 않습니다(즉 청크 크기가 256바이트이든 4096바이트이든 순서가 뒤바뀐 수집의 예상 영향은 같으며, 이는 당연한 결과입니다).
그 외에 다음과 같은 요점을 관찰할 수 있습니다.

- 데이터베이스가 순서가 뒤바뀐 표본을 1% 받으면 수집 속도에 미치는 전체 영향은 낮거나 측정할 수 없을 정도입니다.

- 5%, 10%, 심지어 25%처럼 순서가 뒤바뀐 비율이 더 높으면 초당 연산 수가 전체적으로 5%에서 19%까지 줄어듭니다.

- 순서가 뒤바뀐 수집이 99%일 때도 달성 가능한 초당 연산 수의 감소는 최대 45%로 관찰되었습니다.

![uncompressed-overall-ops-sec-vs-out-of-order-percentage](../../../../../redis/img/timeseries_uncompressed-overall-ops-sec-vs-out-of-order-percentage.webp)

![uncompressed-overall-p50-lat-vs-out-of-order-percentage](../../../../../redis/img/timeseries_uncompressed-overall-p50-lat-vs-out-of-order-percentage.webp)

![uncompressed-out-of-order-overhead-table](../../../../../redis/img/timeseries_uncompressed-out-of-order-overhead-table.webp)
