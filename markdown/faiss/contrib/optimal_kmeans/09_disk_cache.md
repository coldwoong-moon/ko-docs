<!-- 원문: https://github.com/facebookresearch/faiss/blob/v1.16.1/contrib/optimal_kmeans/09_disk_cache.md | FAISS 1.16.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 9. 디스크의 수준 테이블(플래그 `disk_cache`)

엔트리당 약 2바이트이면 점 n = 40개의 압축된 수준 테이블은 2 TB를 차지하며, 이는 컴퓨터의
RAM보다 큽니다. `disk_cache` 플래그를 사용하면 압축된 수준 테이블을 임시 디렉터리의
파일에 저장하고 한 번에 일부만 메모리에 둡니다. 결과는
같습니다.

```python
cost, assign = optimal_kmeans(xt, k, version="multigpu,disk_cache",
                              options={"cache_dir": "/scratch", "disk_cache_bytes": 500 << 30})
```

이는 논문 부록 O.3의 "Compression" 단락에 나오는 첫 번째 우회 방법입니다.
블록은 순차적으로 기록하고, RAM의 캐시를 통해 임의 접근으로 읽습니다.

## 9.1 블록 파일

`OptimalKMeansCompressedLevel::set_disk_cache(dir, cache)`는 수준 테이블을 디스크 저장소로 전환합니다.
인코더가 블록 s를 저장할 때(`store_block`) 파일 두 개에 기록합니다.

* `dir/b<s>.blk`: 정확한 엔트리의 분할을 제외한 블록으로, Faiss 입출력 함수로
    직렬화합니다(`IOWriter`, `WRITEVECTOR`).
* `dir/b<s>.spl`: 정확한 엔트리의 분할(uint64). 역추적만 읽으므로
    (수준 테이블마다 엔트리 몇 개, `exact_split`) 메모리에 로드하지 않습니다.

드라이버는 `cache_dir`(기본값: 시스템의 임시 디렉터리, `TMPDIR`) 아래에 실행마다
디렉터리 하나를, 수준 테이블마다 하위 디렉터리 하나를 만들고, `keep_cache`를 설정하지 않으면
마지막에 삭제합니다. 파일은 여러 번 읽으므로 로컬 디스크에 있어야 합니다.

## 9.2 메모리 예산

`OptimalKMeansDiskCache`는 실행의 모든 수준 테이블이 공유하는 예산(`disk_cache_bytes`, 기본값은
사용 가능한 메모리의 절반)을 담습니다. 방금 인코딩되었거나, GPU 로더, 인코더의 인증,
정확한 엔진이 필요로 해서 파일에서 읽은 블록은
메모리에 유지합니다. 메모리의 블록이 예산을 넘으면
가장 오래된 것부터 해제합니다(선입선출).

블록의 모든 사용자는 `shared_ptr`을 반환하는 `get_block(s)`로 블록을 얻습니다.
캐시가 해제한 블록은 아직 읽고 있는 스레드에 대해 유효하게 남아 있고,
마지막 스레드가 끝나면 메모리에서 해제됩니다. RAM 모드에서 `get_block`은 참조 횟수를 세지 않는
포인터를 반환하므로 코드는 두 모드에서 같습니다. 인코더는 인증에 필요한 입력
블록을 출력 블록마다 한 번씩 가져옵니다.

**죽은 블록은 해제됩니다.** 출력 블록은 popcount가 감소하는 순서로 처리하며(7.3절),
출력 블록 s는 s에 포함된, popcount ≤ popcount(s)인 입력 블록만
읽습니다. 따라서 popcount가 p 이상인 모든 출력 블록이 인코딩되면 popcount가 p인 입력
블록은 죽은 것입니다. 이후 결합이 입력 수준 테이블을 읽지 않으면, 예산과 관계없이 그 시점에 죽은
블록을 메모리에서 버리며(`drop_block(s)`), 최종 단계에서 필요하면
파일에서 다시 읽습니다. 그러면 메모리에 있는 블록은
아직 필요한 것들입니다. 결합 c + c 동안에는 아직 소비되지 않은 입력 층과 지금까지
인코딩된 출력 블록이며, 약 수준 테이블 하나만큼입니다(논문의 수치: 수준 테이블이 0.5 – 0.6 TB일 때 n = 39,
k = 9에서 680 GiB). 예산은 이것이 예산을 넘거나 최종 단계일 때에만
중요합니다.

## 9.3 매개변수

`"multigpu"`의 옵션(8.2절)에 다음이 더해집니다.

| 옵션 | 기본값 | 의미 |
|---|---|---|
| `cache_dir` | 시스템 임시 디렉터리 | 실행 디렉터리를 만드는 위치 |
| `disk_cache_bytes` | 사용 가능한 메모리의 절반 | 메모리에 유지하는 블록 |
| `keep_cache` | False | 마지막에 파일을 삭제하지 않음(경로는 `stats["cache_dir"]`) |

`stats`는 각 수준 테이블의 디스크 바이트(`disk_bytes`), 각 결합이 끝났을 때 메모리에 있는
블록(`disk_cache_bytes`: 새 수준 테이블만. 입력 수준 테이블은 해제되었습니다),
블록의 최대 메모리(`disk_cache_peak_bytes`), 디스크에서 읽은 블록의
수(`disk_cache_loads`)를 제공합니다.

## 9.4 속도

H100 GPU 8개, CPU 스레드 128개, 로컬 디스크 어레이(`/scratch`)의 파일, deep1b의 점
n개, `disk_cache_bytes` = 64 GiB:

| n | k | RAM(8장) | 디스크 | 수준 테이블당 파일 | 메모리의 블록(최대) |
|---|---|---|---|---|---|
| 32 | 8 | 26 s | 37 s | 7.6 GiB | 8.8 GiB |
| 36 | 8 | 457 s | 472 s | 122 GiB | 64 GiB |

n = 36에서 수준 테이블은 (정확한 엔트리의 분할을 제외하고) 메모리에서 70 GiB를 차지하며,
결합의 입력 테이블 두 개의 블록은 예산에 들어가지 않습니다. 이 실행은 블록
23314개를 파일에서 다시 읽었고, 시간이 3% 더 걸렸습니다.

## 9.5 테스트

* `tests/test_optimal_kmeans.py`의 `test_disk_cache`: 블록 몇 개만큼의 예산으로 디스크에 둔
    수준 테이블을 참조 구현과 대조합니다(디코딩된 블록, 하한, 정확한 분할, 최종 행).
* `faiss/gpu/test/torch_test_optimal_kmeans_gpu.py`의 `test_disk_cache_*`: 수준 테이블보다 작은 예산으로
    `"multigpu,disk_cache"`를 `"C,pruned"`와 대조합니다. 실행 디렉터리는 삭제됩니다.
* `test_drop_block`(CPU): 해제된 블록이 예산에서 빠지고 파일에서 다시
    읽힙니다. `test_disk_release_*`(GPU): 수준 테이블보다 큰 예산에서는 각 결합이 끝났을 때
    새 수준 테이블만 메모리에 있습니다.
