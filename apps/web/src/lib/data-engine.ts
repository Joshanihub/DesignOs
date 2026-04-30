/**
 * DesignOS Data Engine
 * Handles external data fetching and mapping to canvas nodes.
 */
export class DataEngine {
  static async fetchData(url: string): Promise<any[]> {
    console.log(`[Data Engine]: Fetching data from ${url}...`);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Sample data for common scenarios
    if (url.includes('users')) {
      return [
        { id: 1, name: 'Alex Rivera', role: 'Design Director', avatar: 'https://i.pravatar.cc/150?u=1' },
        { id: 2, name: 'Jordan Smith', role: 'Lead Architect', avatar: 'https://i.pravatar.cc/150?u=2' },
        { id: 3, name: 'Sam Chen', role: 'Product Manager', avatar: 'https://i.pravatar.cc/150?u=3' }
      ];
    }

    if (url.includes('products')) {
      return [
        { id: 1, title: 'Midnight Watch', price: '$299', img: 'https://picsum.photos/seed/watch/400/400' },
        { id: 2, title: 'Gold Earbuds', price: '$159', img: 'https://picsum.photos/seed/earbuds/400/400' },
        { id: 3, title: 'Onyx Laptop', price: '$1299', img: 'https://picsum.photos/seed/laptop/400/400' }
      ];
    }

    return [];
  }

  static bindDataToNodes(data: any[], templateNodeId: string) {
     // Logic to clone the template node for each item in data
     console.log(`[Data Engine]: Binding ${data.length} items to template ${templateNodeId}`);
  }
}
