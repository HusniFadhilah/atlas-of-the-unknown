from exoplanets import build, num


def row(**kw):
    base = {'list': 'Confirmed planets', 'discoverymethod': 'transit', 'discoveryyear': '2016', 'semimajoraxis': '0.1', 'mass': '0.5'}
    return {**base, **kw}


def test_num_rejects_missing_and_non_positive():
    assert num('') is None and num('-1') is None and num(None) is None and num('2') == 2.0


def test_counts_only_confirmed_planets():
    out = build([row(), row(list='Controversial'), row(discoverymethod='RV', mass='')])
    assert out['total'] == 2
    assert out['methods'] == {'transit': 1, 'radial velocity': 1}
    assert out['withAxisAndMass'] == 1
    assert out['points'] == [[0.1, 0.5, 'transit']]


def test_empty_input():
    assert build([])['total'] == 0
