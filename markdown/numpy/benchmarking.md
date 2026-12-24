<!-- 원문: https://numpy.org/doc/stable/benchmarking.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# NumPy 벤치마크

Airspeed Velocity로 NumPy를 벤치마킹합니다.

## 사용법

Airspeed Velocity는 달리 지시하지 않는 한 빌드와 Python virtualenv를 스스로 관리합니다. 벤치마크를 실행하기 위해 현재 Python 환경에 NumPy 개발 버전을 설치할 필요는 없습니다.

시작하기 전에 *airspeed velocity*가 설치되어 있는지 확인하세요. 기본적으로 *asv*는 anaconda와 virtualenv를 지원합니다:

```python
pip install asv
pip install virtualenv
```

새 벤치마크를 기여한 뒤에는 풀 리퀘스트를 제출하기 전에 로컬에서 테스트해야 합니다.

모든 벤치마크를 실행하려면 명령줄에서 NumPy 루트 디렉터리로 이동해 다음을 실행하세요:

```python
spin bench
```

이 명령은 NumPy를 빌드하고 `benchmarks/`에 정의된 사용 가능한 모든 벤치마크를 실행합니다. (참고: 시간이 걸릴 수 있습니다. 실행 시간의 분포를 측정하기 위해 각 벤치마크를 여러 번 실행합니다.)

벤치마크를 로컬에서 **테스트**할 때는 반복 없이 실행하는 것이 더 나을 수 있습니다:

```python
cd benchmarks/
export REGEXP="bench.*Ufunc"
asv run --dry-run --show-stderr --python=same --quick -b $REGEXP
```

여기서 벤치마크를 대조하는 데 사용하는 정규 표현식은 `$REGEXP`에 저장되며, *–quick*은 반복을 피하기 위해 사용합니다.

`bench_core.py`와 같은 특정 벤치마크 모듈의 벤치마크를 실행하려면 확장자를 뺀 파일 이름을 덧붙이기만 하면 됩니다:

```python
spin bench -t bench_core
```

`bench_creation.py`의 `MeshGrid`처럼 클래스에 정의된 벤치마크를 실행하려면 다음과 같이 합니다:

```python
spin bench -t bench_creation.MeshGrid
```

벤치마크 결과의 변화를 다른 버전/커밋/브랜치와 비교하려면 `--compare` 옵션(또는 동등한 `-c`)을 사용하세요:

```python
spin bench --compare v1.6.2 -t bench_core
spin bench --compare 20d03bcfd -t bench_core
spin bench -c main -t bench_core
```

위의 모든 명령은 결과를 콘솔에 일반 텍스트로 표시하며, 결과는 향후 커밋과 비교할 수 있도록 저장되지 않습니다. 더 세밀한 제어와 그래픽 보기를 원하고 나중에 비교할 수 있도록 결과를 저장하려면 ASV 명령을 실행할 수 있습니다(결과를 기록하고 HTML 생성):

```python
cd benchmarks
asv run -n -e --python=same
asv publish
asv preview
```

`asv` 사용법에 대한 자세한 내용은 [ASV documentation](https://asv.readthedocs.io/)에서 찾을 수 있습니다. 명령줄 도움말은 평소와 같이 `asv --help`와 `asv run --help`로 볼 수 있습니다.

## 버전 벤치마킹하기

여러 머신에서 로컬로 릴리스만 벤치마킹하거나 시각화하려면, `asv`로 실행하기 전에 태그와 해당 커밋을 생성할 수 있습니다. 즉 다음과 같습니다:

```python
cd benchmarks
# Get commits for tags
# delete tag_commits.txt before re-runs
for gtag in $(git tag --list --sort taggerdate | grep "^v"); do
git log $gtag --oneline -n1 --decorate=no | awk '{print $1;}' >> tag_commits.txt
done
# Use the last 20
tail --lines=20 tag_commits.txt > 20_vers.txt
asv run HASHFILE:20_vers.txt
# Publish and view
asv publish
asv preview
```

이러한 결과를 기여하는 방법에 대한 자세한 내용은 [benchmark results repository](https://github.com/HaoZeke/asv-numpy)를 참고하세요.

## 벤치마크 작성하기

벤치마크를 작성하는 기본 방법은 [ASV documentation](https://asv.readthedocs.io/)을 참고하세요.

고려할 사항은 다음과 같습니다.

- 벤치마크 스위트는 어떤 NumPy 버전으로도 임포트할 수 있어야 합니다.
- 벤치마크 매개변수 등은 설치된 NumPy 버전에 의존하지 않아야 합니다.
- 벤치마크의 실행 시간을 합리적으로 유지하도록 노력하세요.
- 벤치마크를 작성할 때 약간의 요령이 필요하더라도, `time.clock`으로 시간 측정을 직접 만들기보다 ASV의 `time_` 메서드로 시간을 벤치마킹하는 것이 좋습니다.
- 배열 등을 준비하는 작업은 일반적으로 `time_` 메서드가 아니라 `setup` 메서드에 넣어야 합니다. 그래야 준비 시간이 벤치마킹하는 연산의 시간과 함께 계산되지 않습니다.
- `np.empty`나 `np.zeros`로 만든 큰 배열은 메모리에 접근할 때까지 물리 메모리에 할당되지 않을 수 있다는 점에 유의하세요. 이것이 원하는 동작이라면 setup 함수에 주석으로 꼭 남기세요. 알고리즘을 벤치마킹하는 경우, 사용자가 새로 만든 빈 배열이나 0으로 채운 배열에 그 알고리즘을 실행할 가능성은 낮습니다. 배열을 만든 뒤 `np.ones`나 `arr.fill(value)`를 호출하면 setup 단계에서 페이지 폴트가 발생하도록 강제할 수 있습니다.
