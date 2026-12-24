<!-- 원문: https://redis.io/docs/latest/develop/ai/search-and-query/advanced-concepts/synonyms/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 동의어 지원

Redis Open Source의 동의어 지원에 대한 세부 정보

Redis Open Source는 동의어를 지원합니다. 즉 동의어 데이터 구조로 정의된 동의어를 검색합니다.

동의어 데이터 구조는 각각 동의어 용어를 담은 그룹의 집합입니다. 예를 들어 다음 동의어 데이터 구조에는 세 개의 그룹이 있고 각 그룹에는 세 개의 동의어 용어가 있습니다.

```
{boy, child, baby}
{girl, child, baby}
{man, person, adult}
```

이 세 그룹이 동의어 데이터 구조 안에 있으면 "child"를 검색하여 "boy", "girl", "child", "baby"가 포함된 문서를 받을 수 있습니다.

## 동의어 검색 기법

단순한 HashMap을 사용하여 용어와 그룹 ID를 매핑합니다. 인덱스를 만드는 동안 현재 용어가 동의어 맵에 있는지 확인하고, 있으면 해당 용어가 속한 모든 그룹 ID를 가져옵니다.

각 그룹 ID에 대해 용어 자체와 같은 정보를 담은 "\~\<id\>"라는 레코드를 역색인에 하나 더 추가합니다. 검색할 때는 검색어가 동의어 맵에 있는지 확인하고, 있으면 해당 용어가 속한 모든 그룹 ID를 가져옵니다. 각 그룹 ID에 대해 "\~\<id\>"를 검색하고 결합된 결과를 반환합니다. 이 기법은 주어진 용어의 모든 동의어가 반환되도록 보장합니다.

## 동시성 처리

인덱싱은 별도의 스레드에서 수행되므로 인덱싱 중에 동의어 맵이 바뀔 수 있으며, 이로 인해 인덱싱이나 검색 중에 데이터 손상이나 충돌이 발생할 수 있습니다. 이 문제를 해결하기 위해 인덱싱용으로 읽기 전용 사본을 만듭니다. 읽기 전용 사본은 참조 횟수를 사용하여 관리합니다.

동의어 맵이 바뀌지 않는 한 원래 동의어 맵은 자신의 읽기 전용 사본에 대한 참조를 유지하므로 사본은 해제되지 않습니다. 동의어 맵 안의 데이터가 바뀌면 동의어 맵은 읽기 전용 사본의 참조 횟수를 줄입니다. 이렇게 하면 모든 인덱서가 읽기 전용 사본 사용을 마쳤을 때 사본이 자동으로 해제됩니다. 또한 다음에 인덱서가 읽기 전용 사본을 요청하면 동의어 맵이 (새 데이터를 담은) 새 사본을 만들어 반환합니다.

## 예제

```
# Create an index
> FT.CREATE idx schema t text

# Create a synonym group 
> FT.SYNUPDATE idx group1 hello world

# Insert documents
> HSET foo t hello
(integer) 1
> HSET bar t world
(integer) 1

# Search
> FT.SEARCH idx hello
1) (integer) 2
2) "foo"
3) 1) "t"
   2) "hello"
4) "bar"
5) 1) "t"
   2) "world"
```
