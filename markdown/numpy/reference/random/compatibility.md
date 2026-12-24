<!-- 원문: https://numpy.org/doc/stable/reference/random/compatibility.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 호환성 정책

[`numpy.random`](index.md#module-numpy.random "numpy.random")은 NumPy의 나머지 부분보다 다소 엄격한 호환성 정책을 갖습니다. 의사 난수를 사용하는 사람은 같은 시드가 주어졌을 때 실행을 세부까지 재현할 수 있어야 하는 경우(이른바 “스트림 호환성”)가 많으므로, 이러한 요구와 알고리즘을 개선할 수 있는 유연성 사이에서 균형을 맞추려고 합니다. NEP 19는 이 정책의 변천을 설명합니다.

우리가 보장하는 주된 호환성은 특정 조건에서 실행 간의 스트림 호환성입니다. 같은 [`BitGenerator`](https://numpy.org/doc/2.5/reference/generated/numpy.random.BitGenerator.html#numpy.random.BitGenerator "(numpyref에서)")와 같은 시드로 [`Generator`](generator.md#numpy.random.Generator "numpy.random.Generator")를 만들고, 같은 빌드의 `numpy`에서, 같은 환경과 같은 컴퓨터에서, 같은 인수로 같은 순서의 메서드 호출을 수행하면 같은 숫자 스트림을 얻어야 합니다. 이 조건들이 매우 엄격하다는 점에 유의하세요. 이보다 훨씬 많은 것을 보장하기 어렵게 만드는, NumPy가 통제할 수 없는 요인이 여럿 있습니다. 예를 들어 CPU마다 부동소수점 연산을 다르게 구현하며, 이로 인해 특정 경계 사례에서 차이가 생겨 스트림의 나머지로 연쇄적으로 퍼질 수 있습니다. 또 다른 예로 [`Generator.multivariate_normal`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.multivariate_normal.html#numpy.random.Generator.multivariate_normal "(numpyref에서)")은 [`numpy.linalg`](../routines.linalg.md#module-numpy.linalg "numpy.linalg")의 행렬 분해를 사용합니다. 같은 플랫폼에서도 `numpy`의 빌드가 다르면 링크된 LAPACK에서 이 행렬 분해 알고리즘의 다른 버전을 사용할 수 있고, 그 결과 [`Generator.multivariate_normal`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.multivariate_normal.html#numpy.random.Generator.multivariate_normal "(numpyref에서)")이 완전히 다른(그러나 똑같이 유효한!) 결과를 반환할 수 있습니다. 이러한 영향에 더 강한 알고리즘을 선호하려고 노력하지만, 이는 언제나 완벽하지 않습니다.

참고

대부분의 [`Generator`](generator.md#numpy.random.Generator "numpy.random.Generator") 메서드는 분포에서 여러 값을 배열로 추출할 수 있게 합니다. 위 정책의 관점에서 요청한 배열의 크기는 하나의 매개변수입니다. `rng.random()`을 5번 호출하는 것이 `rng.random(5)`와 같은 숫자를 준다고 *보장되지* 않습니다. 크기가 다른 블록에 다른 알고리즘을 사용하기로 결정할 권한은 우리가 보유합니다. 실제로 이런 일은 드물게 일어납니다.

NumPy의 나머지 부분과 마찬가지로 버전 간 API 소스 호환성은 일반적으로 유지합니다. API를 깨는 변경을 *반드시* 해야 한다면 NumPy의 일반 정책에 따라 적절한 사용 중단 기간과 경고를 거쳐서만 진행합니다.

[`Generator`](generator.md#numpy.random.Generator "numpy.random.Generator")나 [`default_rng`](generator.md#numpy.random.default_rng "numpy.random.default_rng")에 새 기능을 도입하거나 성능을 개선하기 위해 스트림 호환성을 깨는 것은 *주의*를 기울여 *허용*됩니다. 이러한 변경은 기능으로 간주되므로 기능의 표준 릴리스 주기보다 빨라지지 않습니다(즉 `X.Y` 릴리스에서만 이루어지고 `X.Y.Z`에서는 절대 이루어지지 않습니다). 이러한 목적에서 느린 속도는 버그로 간주되지 않습니다. 스트림 호환성을 깨는 정확성 버그 수정은 평소처럼 버그 수정 릴리스에서 이루어질 수 있지만, 개발자는 다음 기능 릴리스까지 기다릴 수 있는지 고려해야 합니다. 개발자는 스트림 호환성이 깨질 때 사용자가 겪는 고통을 개선 사항과 비교해 크게 고려하기를 권장합니다. 가치 있는 개선의 한 예는 성능을 크게 높이기 위해 알고리즘을 바꾸는 것으로, 예를 들어 가우시안 변량 생성에 쓰이는 [Box-Muller 변환](https://en.wikipedia.org/wiki/Box%E2%80%93Muller_transform) 방법에서 더 빠른 [지구라트 알고리즘](https://en.wikipedia.org/wiki/Ziggurat_algorithm) 으로 옮기는 것입니다. 권장하지 않는 개선의 예는 작은 성능 향상을 위해 지구라트 테이블을 조금만 조정하는 것입니다.

참고

특히 [`default_rng`](generator.md#numpy.random.default_rng "numpy.random.default_rng")는 사용하는 기본 [`BitGenerator`](https://numpy.org/doc/2.5/reference/generated/numpy.random.BitGenerator.html#numpy.random.BitGenerator "(numpyref에서)")를 변경할 수 있습니다(이 역시 *주의*를 기울이고 충분히 미리 경고합니다).

일반적으로 [`BitGenerator`](https://numpy.org/doc/2.5/reference/generated/numpy.random.BitGenerator.html#numpy.random.BitGenerator "(numpyref에서)") 클래스는 버전 간 스트림 호환성을 더 강하게 보장합니다. 덕분에 이를 필요로 하는 하위 사용자에게 더 견고한 구성 요소가 될 수 있습니다. 제한된 API 표면 덕분에 버전 간 이러한 호환성을 유지하기가 더 쉽습니다. 개별 호환성 보장은 각 [`BitGenerator`](https://numpy.org/doc/2.5/reference/generated/numpy.random.BitGenerator.html#numpy.random.BitGenerator "(numpyref에서)") 클래스의 독스트링을 참고하세요.

레거시 [`RandomState`](legacy.md#numpy.random.RandomState "numpy.random.RandomState")와 [관련 편의 함수](legacy.md#functions-in-numpy-random)는 버전 간 호환성을 더 엄격하게 보장합니다. NEP 19에 설명된 이유로 NumPy 개발 초기에 버전 간 안정성에 대해 더 강한 약속을 했습니다. 이런 종류의 호환성이 필요한 제한적인 사용 사례(테스트용 데이터 생성 등)가 아직 있으므로, 가능한 한 많은 호환성을 유지합니다. [`RandomState`](legacy.md#numpy.random.RandomState "numpy.random.RandomState")는 정확성 버그를 고치기 위해서라도 더 이상 수정하지 않습니다. NumPy의 내부가 바뀌더라도 [`RandomState`](legacy.md#numpy.random.RandomState "numpy.random.RandomState")가 세그폴트 없이 계속 동작하도록 사소한 수정을 하거나 독스트링을 일부 고칠 수 있는 회색 지대가 몇 가지 있습니다. 그러나 앞에서 언급한 컴퓨터 간, 빌드 간 변동에 관한 주의 사항은 [`Generator`](generator.md#numpy.random.Generator "numpy.random.Generator")와 마찬가지로 [`RandomState`](legacy.md#numpy.random.RandomState "numpy.random.RandomState")에도 그대로 적용됩니다.
