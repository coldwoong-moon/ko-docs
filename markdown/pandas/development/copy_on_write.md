<!-- 원문: https://pandas.pydata.org/docs/development/copy_on_write.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# Copy on Write

Copy on Write는 인덱싱 API를 단순화하고, 가능하면 복사를 피해 성능을 개선하는 메커니즘입니다. CoW는 다른 DataFrame이나 Series에서 어떤 방식으로든 파생된 DataFrame이나 Series가 항상 사본처럼 동작함을 뜻합니다. Copy on Write를 효율적으로 사용하는 방법에 관한 설명은 [여기](../user_guide/migration.md#copy-on-write)에서 볼 수 있습니다.

## 참조 추적

DataFrame에 쓸 때 사본을 만들어야 하는지 판단하려면 값이 다른 DataFrame과 공유되는지 알아야 합니다. pandas는 언제 복사를 일으켜야 하는지 알 수 있도록 다른 블록과 값을 공유하는 모든 `Blocks`를 내부적으로 추적합니다. 참조 추적 메커니즘은 Block 수준에서 구현되어 있습니다.

값이 서로 메모리를 공유하는 모든 블록을 추적하는 사용자 정의 참조 추적 객체 `BlockValuesRefs`를 사용합니다. 참조는 약한 참조로 유지됩니다. 메모리를 일부 공유하는 모든 블록 쌍은 같은 `BlockValuesRefs` 객체를 가리켜야 합니다. 한 블록이 스코프를 벗어나면 그 블록에 대한 참조는 사라집니다. 그 결과 참조 추적 객체는 항상 살아 있으면서 메모리를 공유하는 블록이 몇 개인지 알고 있습니다.

[`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")이나 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)") 객체가 다른 객체와 데이터를 공유할 때마다 각 객체는 자신만의 BlockManager와 Block 객체를 가져야 합니다. 다시 말해 하나의 Block 인스턴스(중간 객체가 아니라 DataFrame이 보유한 것)는 항상 단 하나의 DataFrame/Series 객체에서만 고유하게 사용되어야 합니다. 예를 들어 같은 Block을 다른 객체에 사용하려면 `block.copy(deep=False)`로 Block 인스턴스의 얕은 사본을 만들 수 있습니다(내부 값이 같은 새 Block 인스턴스를 만들고 참조를 올바르게 설정합니다).

값을 쓰기 전에 우리와 데이터를 공유하는 다른 블록이 살아 있는지 참조 추적 객체에 물어볼 수 있습니다. 실제로 살아 있는 다른 블록이 있으면 쓰기 전에 복사를 일으킬 수 있습니다.
