<!-- 원문: https://numpy.org/doc/stable/building/cpu_simd.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# CPU 지원과 SIMD

NumPy는 폭넓은 플랫폼과 CPU를 지원하며, 특정 CPU에 최적화된 상당한 양의 코드를 포함합니다. 기본적으로 NumPy는 필요한 최소한의 SIMD 명령어 집합을 갖춘 기준선(예: x86-64 CPU의 SSE4.2)을 대상으로 하고, 런타임에 더 새로운 명령어 집합(예: x86-64의 AVX2와 AVX512)이 감지되면 동적 디스패치를 사용해 이를 활용합니다.

이 동작을 수정하는 데 사용할 수 있는 빌드 옵션이 여럿 있습니다. 기본 빌드 설정은 이식성과 성능을 모두 고려해 선택되었으며, 재배포 가능한 바이너리를 만들 때와 로컬에 설치할 때 모두 최적에 상당히 가까울 것입니다. 그렇지만 더 작은 바이너리를 얻거나, 매우 오래된 하드웨어에 설치하거나, 버그를 우회하거나, 테스트하는 등 기본 동작을 바꾸고 싶은 이유가 있을 수 있습니다.

로컬 컴퓨터에서 사용할 수 있는 모든 CPU 기능을 감지해 사용하려면 다음과 같이 합니다:

```python
$ python -m pip install . -Csetup-args=-Dcpu-baseline="native" -Csetup-args=-Dcpu-dispatch="none"
```

SIMD 최적화가 전혀 없는 더 낮은 기준선을 사용하려면 다음과 같이 합니다. 매우 오래된 CPU에 유용합니다:

```python
$ python -m pip install . -Csetup-args=-Dcpu-baseline="none"
```

더 많은 사용 시나리오와 NumPy의 SIMD 지원에 대한 더 자세한 정보는 [CPU Build Options](https://numpy.org/doc/2.5/reference/simd/build-options.html#cpu-build-options "(numpyref에서)")를 참고하세요.
