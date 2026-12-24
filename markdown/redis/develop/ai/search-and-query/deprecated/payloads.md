<!-- 원문: https://redis.io/docs/latest/develop/ai/search-and-query/deprecated/payloads/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 문서 페이로드

페이로드 지원(사용 중단됨)

!!! warning "경고"

    페이로드 기능은 2.0에서 사용 중단되었습니다

일반적으로 Redis Open Source는 문서를 해시나 JSON으로 저장합니다. 그러나 집계나 점수 함수에서 일부 데이터에 접근하고 싶다면 Redis가 해당 데이터를 인라인 페이로드로 저장할 수 있습니다. 이를 통해 매우 낮은 비용으로 점수 계산을 위해 문서의 프로퍼티를 평가할 수 있습니다.

점수 함수는 이미 문서 플래그와 점수가 들어 있는 DocumentMetaData에 접근할 수 있으므로, Redis는 런타임에 평가할 수 있는 사용자 정의 페이로드를 추가할 수 있습니다.

페이로드는 인덱싱되지 않으며(NOT) 엔진이 어떤 방식으로도 처리하지 않습니다. 단지 쿼리 시점에 평가하고 선택적으로 가져오기 위해 존재합니다. JSON 객체나 문자열일 수 있으며, 빠른 평가에 관심이 있다면 빠르게 디코딩할 수 있는 일종의 바이너리 인코딩 데이터가 바람직합니다.

## 쿼리 시점에 페이로드 평가하기

점수 함수를 구현할 때 노출되는 함수의 시그니처는 다음과 같습니다.

```c
double (*ScoringFunction)(DocumentMetadata *dmd, IndexResult *h);
```

!!! note "참고"

    현재 점수 함수는 동적으로 추가할 수 없으며, 엔진을 포크하고 함수를 교체해야 합니다.

DocumentMetaData에는 몇 가지 필드가 있으며, 그중 하나가 페이로드입니다. 페이로드는 임의 길이의 단순한 바이트 배열을 감쌉니다.

```c
typedef struct  {
    char *data,
    uint32_t len;
} DocumentPayload;
```

문서에 페이로드가 설정되지 않았으면 단순히 NULL입니다. NULL이 아니면 디코딩할 수 있습니다. 앞에 오는 버전 번호 등 페이로드에 대한 일부 메타데이터를 페이로드 안에 인코딩하는 것이 좋습니다.

## 문서에서 페이로드 가져오기

검색할 때 엔진에 문서 페이로드를 요청할 수 있습니다.

이는 [`FT.SEARCH`](https://redis.io/docs/latest/commands/ft.search/)에 `WITHPAYLOADS` 키워드를 추가하여 수행합니다.

`WITHPAYLOADS`가 설정되면 반환되는 결과에서 페이로드가 문서 id 뒤에 옵니다.
`WITHSCORES`도 설정되면 페이로드가 점수 뒤에 옵니다.
