<!-- 원문: https://github.com/facebookresearch/faiss/blob/v1.16.1/contrib/optimal_kmeans/04_simd.md | FAISS 1.16.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 4. AVX-512(Faiss의 SIMD 수준)

이 장에서는 3장의 내부 루프를, 한 번에 float 16개를 처리하는 AVX-512 명령어로
실행합니다. 새로운 알고리즘이나 새로운 버전 문자열을 추가하지 않습니다. 결과는
같으며, 다른 Faiss 코드와 마찬가지로 Faiss의 **SIMD 수준**이 허용할 때마다
버전 `"C"`와 `"C,pruned"`가 AVX-512 커널을
사용합니다(`faiss/docs/simd_dynamic_dispatch_migration.md` 참고).

* 동적 디스패치 빌드(`FAISS_OPT_LEVEL=dd`)에서는 수준을 런타임에 감지하며,
    `faiss.SIMDConfig.set_level(...)`이나 환경 변수
    `FAISS_SIMD_LEVEL`로 변경할 수 있습니다.
* 정적 빌드에서는 `avx512`와 `avx512_spr`이 AVX-512를 사용하고, 나머지는 일반
    커널을 사용합니다.

```python
faiss.SIMDConfig.set_level(faiss.SIMDLevel_NONE)        # generic kernels
cost, assign = optimal_kmeans(xt, k, version="C,pruned")
faiss.SIMDConfig.set_level(faiss.SIMDLevel_AVX512)      # AVX-512 kernels
cost, assign = optimal_kmeans(xt, k, version="C,pruned")
```

AVX512_SPR 수준과 AVX512_VPOPCNT 수준은 AVX-512 커널을 사용하고, AVX2는 일반
커널을 사용합니다.

## 4.1 코드의 구성

3장의 엔진(`BlockCombiner-inl.h`)은 SIMD 수준에 대한 템플릿입니다. 내부 루프는
`BlockKernels<SL>`의 정적 함수이며, 나머지 전부(추측 패스, 쌍,
검색, 항목)는 한 번만 작성되어 있습니다.

| 함수 | 하는 일 | 호출 시점 |
|---|---|---|
| `stage` | 노드의 자식 81개를 검사합니다(3.6) | 남은 노드마다 한 번 |
| `bottom` | 수준 4 노드의 후보 81개를 누적기 엔트리 16개와 비교합니다 | 남은 수준 4 노드마다 한 번 |
| `dense_tile` | 출력 16개짜리 타일의 모든 후보(3.7) | 밀집 쌍 |
| `level4`, `reduce16`, `max16_u64` | 최소 트리와 최대 트리의 수준(3.1) | 설정, 영역 트리 |

`BlockCombiner-inl.h`에 있는 기본 템플릿은 일반 C++입니다. 파일
`BlockCombiner-avx512.cpp`는 `BlockKernels<SIMDLevel::AVX512>`를 특수화하고 이를 사용해
엔진을 만듭니다. 이 파일은 SIMD 코드에 관한 Faiss 관례를 따릅니다.

* `FAISS_SIMD_AVX512_SRC`(`faiss/CMakeLists.txt`)에 나열되어 있으므로, 동적 디스패치
    빌드(`FAISS_OPT_LEVEL=dd`)와 `avx512` 빌드에서는 AVX-512 플래그로 컴파일되고,
    일반 빌드에서는 전혀 컴파일되지 않습니다.
* `optimal_kmeans_block_combiner`는 `with_selected_simd_levels`(수준 NONE과 AVX512)로
    현재 수준의 엔진을 만듭니다. AVX512 특수화는
    `COMPILE_SIMD_AVX512` 아래에 선언되어 있습니다.
* 두 파일에서 모두 컴파일되는 헤더 부분은 익명 네임스페이스에 있습니다. 링커가
    함수의 일반 사본을 AVX-512 사본으로 대체할 수 없게 하기 위해서입니다. 그렇게 대체되면
    AVX-512가 없는 CPU에서 비정상 종료합니다.


## 4.2 레지스터 6개에 담긴 자식 81개

3장과 같은 순서로 정렬된 4비트 그룹의 쌍 (p, q) 81개를 레인 16개짜리 행 6개에
채웁니다(마지막 행은 레인이 하나입니다). 각 행마다 세 개의 테이블이 각 레인의 p, q,
출력 p | q를 제공합니다. 그러면 노드 검사는 각 행에 대해 다음과 같습니다.

```
lo  = permute(left[row], minA) + permute(right[row], minB)    rounded down
U   = permute(out[row], maxU)
keep = not (lo > U)  and  not (tie rule of 3.5)
```

여기서 `minA`, `minB`, `maxU`는 노드 아래의 트리 값 16개이며, 레지스터에 한 번
로드합니다. 남은 레인은 `compress`로 엔트리 번호의 목록으로 기록합니다. 바닥
검사도 같지만, 테이블 값 자체를 가장 가까운 값으로 반올림해 누적기 엔트리
16개와 비교합니다. 이는 행 6개에 대한 단일 패스로, `acc` 이하인 후보가 있는지만
확인합니다. 드물게 있는 그런 후보는 스칼라 업데이트로 갑니다.

**반올림.** AVX-512는 반올림 모드를 바꾸지 않고 개별 덧셈을 올림하거나 내림할 수
있습니다(`_mm512_add_round_ps`와 `_MM_FROUND_TO_NEG_INF`). 이렇게 하면 일반 커널의
TwoSum 코드와 같거나 약간 더 빡빡한 한계를 얻습니다(한계는 안전하기만 하면 되며,
둘 다 안전합니다).

## 4.3 밀집 타일

밀집 타일은 a의 엔트리 16개와 b의 엔트리 16개를 출력 16개로 결합합니다. 후보는 81개입니다.
`combo16`은 고정된 순열 네트워크와, 동점이면 가장 작은 분할을 유지하는 사전식
최솟값으로 이를 전부 레지스터 안에서 수행합니다. 출력 타일의 부분 그룹 X의
타일은 X가 증가하는 순서로 방문하므로, 동점이면 앞선 것(더 작은 분할)이
유지되며, 결과는 타일마다 한 번 누적기에 병합합니다. 분할은 타일 안에서
32비트 로컬 값 `(X << 4) | p`로 처리하고 병합할 때 64비트로 넓힙니다.

## 4.4 속도

Intel Xeon Platinum 8562Y+의 코어 하나, d = 8인 무작위 점, 3장과 같은
문제:

일반 = 수준 NONE, AVX-512 = 수준 AVX512_SPR(이 컴퓨터의 기본값).

| n | k | `"C"` 일반 | `"C"` AVX-512 | `"C,pruned"` 일반 | `"C,pruned"` AVX-512 |
|---|---|---|---|---|---|
| 16 | 4 | 0.030 s | 0.007 s | 0.006 s | 0.003 s |
| 20 | 4 | 2.4 s | 0.53 s | 0.12 s | 0.048 s |
| 24 | 4 | | | 0.96 s | 0.59 s |
| 24 | 8 | | | 3.4 s | 1.4 s |
| 26 | 5 | | | 14 s | 6.0 s |

밀집 경로는 AVX-512로 4.5배 빨라집니다. 가지치기 검색은 1.6 – 2.4배 빨라집니다.
시간의 일부를 커널 밖, 즉 추측 패스와 검색의 임의 메모리
접근에서 쓰기 때문입니다.

## 4.5 테스트

`tests/test_optimal_kmeans.py`: `TestCpp` 클래스와 `TestPruned` 클래스는 빌드에서 사용할 수 있는
모든 SIMD 수준에서 실행됩니다(`TestCpp_NONE`, `TestCpp_AVX512`, `TestPruned_AVX512_SPR`,
…, `common_faiss_tests.py`의 `for_all_simd_levels` 사용). 테이블에는 동점, 부호 있는
0, +inf로 오버플로하는 합이 포함됩니다.
