import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { CryptoData } from "@shared/schema";

const formSchema = z.object({
  coinId: z.string().min(1, "Please select a cryptocurrency"),
  amount: z.string().refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) > 0, {
    message: "Amount must be a positive number",
  }),
  purchasePrice: z.string().refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) > 0, {
    message: "Purchase price must be a positive number",
  }),
});

type FormValues = z.infer<typeof formSchema>;

export function AddPortfolioDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { toast } = useToast();

  const { data: cryptos } = useQuery<CryptoData[]>({
    queryKey: ["/api/crypto/prices"],
  });

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      coinId: "",
      amount: "",
      purchasePrice: "",
    },
  });

  const selectedCoinId = form.watch("coinId");
  const selectedCrypto = cryptos?.find((c) => c.id === selectedCoinId);

  const addToPortfolio = useMutation({
    mutationFn: async (data: {
      coinId: string;
      symbol: string;
      name: string;
      amount: number;
      purchasePrice: number;
    }) => {
      return apiRequest("POST", "/api/portfolio", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/portfolio"] });
      toast({ title: "Asset added to portfolio" });
      form.reset();
      onOpenChange(false);
    },
    onError: () => {
      toast({ title: "Failed to add asset", variant: "destructive" });
    },
  });

  const onSubmit = (values: FormValues) => {
    const crypto = cryptos?.find((c) => c.id === values.coinId);
    if (!crypto) return;

    addToPortfolio.mutate({
      coinId: values.coinId,
      symbol: crypto.symbol,
      name: crypto.name,
      amount: parseFloat(values.amount),
      purchasePrice: parseFloat(values.purchasePrice),
    });
  };

  const handleUseCurrentPrice = () => {
    if (selectedCrypto) {
      form.setValue("purchasePrice", selectedCrypto.current_price.toString());
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add Asset to Portfolio</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="coinId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Cryptocurrency</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-portfolio-coin">
                        <SelectValue placeholder="Select a cryptocurrency" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {cryptos?.slice(0, 50).map((crypto) => (
                        <SelectItem key={crypto.id} value={crypto.id}>
                          <div className="flex items-center gap-2">
                            <img
                              src={crypto.image}
                              alt={crypto.name}
                              className="h-5 w-5 rounded-full"
                            />
                            <span>{crypto.name}</span>
                            <span className="text-muted-foreground uppercase">
                              {crypto.symbol}
                            </span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Amount</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="any"
                      placeholder="0.00"
                      className="font-mono"
                      data-testid="input-portfolio-amount"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="purchasePrice"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Purchase Price (USD)</FormLabel>
                  <div className="flex gap-2">
                    <FormControl>
                      <Input
                        type="number"
                        step="any"
                        placeholder="0.00"
                        className="font-mono"
                        data-testid="input-portfolio-price"
                        {...field}
                      />
                    </FormControl>
                    {selectedCrypto && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleUseCurrentPrice}
                        data-testid="button-use-current-price"
                      >
                        Current
                      </Button>
                    )}
                  </div>
                  {selectedCrypto && (
                    <p className="text-xs text-muted-foreground">
                      Current price: ${selectedCrypto.current_price.toLocaleString()}
                    </p>
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={addToPortfolio.isPending}
                data-testid="button-submit-portfolio"
              >
                {addToPortfolio.isPending ? "Adding..." : "Add Asset"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
