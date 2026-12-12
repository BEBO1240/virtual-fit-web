import PageHeader from '../components/ui/PageHeader';

const FILTERS = [
  {value: 'all', label: 'All'},
  {value: 'jacket', label: 'Jacket'},
  {value: 'shirt', label: 'Shirt'},
  {value: 'trousers', label: 'Trousers'},
];

export default function InventoryPage() {
  return (
    <section id="view-inventory" className="view-section" aria-labelledby="inventory-heading">
      <PageHeader
        id="inventory-heading"
        title="Inventory"
        intro="Pick any piece to try its cut, fabric and color in the studio."
      >
        <div className="filter-bar" role="tablist" aria-label="Filter inventory by category">
          {FILTERS.map(({value, label}) => (
            <button key={value} type="button" className={value === 'all' ? 'filter-btn active' : 'filter-btn'} data-filter={value}>
              {label}
            </button>
          ))}
        </div>
      </PageHeader>

      <div id="inventory-grid" className="catalog-grid" />
    </section>
  );
}
