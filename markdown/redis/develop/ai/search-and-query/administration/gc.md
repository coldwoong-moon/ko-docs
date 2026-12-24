<!-- 원문: https://redis.io/docs/latest/develop/ai/search-and-query/administration/gc/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 가비지 컬렉션

가비지 컬렉션에 대한 세부 정보

## 가비지 컬렉션의 필요성

- 사용자가 문서를 삭제하면 Redis는 문서를 바로 삭제하지 않고 전역 문서 테이블에서 삭제된 것으로 표시하기만 합니다. 이는 효율성을 위한 것입니다. 문서의 길이에 따라 삭제는 긴 작업이 될 수 있습니다.
- 이는 삭제된 문서에 더 이상 내부 숫자 ID가 할당되어 있지 않음을 의미합니다. 인덱스를 순회할 때 삭제 여부를 확인합니다.
- 삭제된 문서 ID에 속한 모든 역색인 항목은 가비지입니다.
- 문서를 업데이트하는 것은 기본적으로 문서를 삭제한 다음 새로운 증분 내부 ID로 다시 추가하는 것과 같습니다. 차이를 비교하지 않고 인덱스에 덧붙이므로 ID는 계속 증가하고 업데이트는 빠릅니다.

위의 모든 내용은 업데이트와 삭제가 많으면 역색인의 많은 부분이 가비지가 되어 속도가 느려지고 불필요한 메모리를 사용한다는 것을 의미합니다.

인덱스를 최적화하고 싶지만 정상적인 동작을 방해하고 싶지도 않습니다. 따라서 최적화 또는 가비지 컬렉션은 방해가 되지 않는 백그라운드 프로세스여야 합니다. 수집할 수 있는 것보다 더 많은 가비지를 만들지 않도록 충분한 기간에 걸쳐 삭제 속도보다 빠르기만 하면 됩니다.

## 단일 용어 인덱스의 가비지 컬렉션

단일 용어 역색인은 블록의 배열이며, 각 블록에는 인코딩된 레코드 목록, 즉 문서 ID 델타와 인덱스 인코딩 방식에 따른 다른 데이터가 들어 있습니다. 이러한 레코드 중 일부가 삭제된 문서를 참조하면 이를 가비지라고 합니다.

알고리즘은 단순합니다.

0. 각 블록의 리더와 라이터를 만듭니다.
1. 각 블록의 레코드를 하나씩 읽습니다.
2. 유효하지 않은 레코드가 없으면 아무것도 하지 않습니다.
3. 가비지 레코드를 찾으면 리더는 전진하지만 라이터는 전진하지 않습니다.
4. 가비지 레코드를 하나 이상 찾으면 델타를 다시 계산하면서 다음 레코드를 라이터에 인코딩합니다.

의사 코드는 다음과 같습니다.

```
foreach index_block as block:
   
   reader = new_reader(block)
   writer = new_write(block)
   garbage = 0
   while not reader.end():
        record = reader.decode_next()
        if record.is_valid():
            if garbage != 0:
                # Write the record at the writer's tip with a newly calculated delta
                writer.write_record(record)
            else:
                writer.advance(record.length)
        else:
            garbage += record.length
```

### 숫자 인덱스의 GC

숫자 인덱스는 (docId 델타, 값)이라는 특수 인코딩을 사용하는 역색인의 트리입니다. 따라서 같은 알고리즘을 적용할 수 있으며, 트리의 각 역색인 객체를 순회하기만 하면 됩니다.

## FORK GC

FORK GC에 대한 정보는 이 [블로그](https://redislabs.com/blog/increased-garbage-collection-performance-redisearch-1-4-1/)에서 볼 수 있습니다.

v1.6부터 FORK GC는 기본 GC 정책이며, 쓰기가 매우 많은 사용 사례에서도 인덱스를 정리하고 쿼리 및 인덱싱 성능을 떨어뜨리지 않는 데 모두 매우 효율적인 것으로 입증되었습니다.
